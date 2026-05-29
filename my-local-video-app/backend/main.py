# backend/main.py
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import httpx
import os
import uuid
import base64
import asyncio
import json

app = FastAPI(title="Cloud Assisted Low Spec Engine")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

OUTPUT_VAULT_DIR = "./downloaded_videos"
os.makedirs(OUTPUT_VAULT_DIR, exist_ok=True)

HF_SPACE_URL = "https://wan-ai-wan2-1.hf.space"


@app.post("/generate")
async def generate_via_free_cloud_api(
    image: UploadFile = File(...),
    prompt: str = Form("Cinematic movement, high definition, smooth panning")
):
    try:
        image_bytes = await image.read()
        base64_image = base64.b64encode(image_bytes).decode('utf-8')
        data_uri = f"data:{image.content_type};base64,{base64_image}"

        session_hash = uuid.uuid4().hex[:10]
        print(f"Session: {session_hash}")

        async with httpx.AsyncClient(timeout=300.0) as client:

            # ✅ Step 1: Submit the i2v job using the correct named endpoint
            join_payload = {
                "data": [
                    prompt,          # prompt (str)
                    {                # image (ImageData object)
                        "url": data_uri,
                        "mime_type": image.content_type,
                        "is_stream": False,
                        "meta": {"_type": "gradio.FileData"}
                    },
                    False,           # watermark (bool)
                    42               # seed (number)
                ],
                "event_data": None,
                "fn_index": None,
                "session_hash": session_hash,
                "trigger_id": 0
            }

            print("Submitting i2v job...")
        join_resp = await client.post(f"{HF_SPACE_URL}/gradio_api/queue/join",           json={
            "data": [
                prompt,
                {
                    "url": data_uri,
                    "mime_type": image.content_type,
                    "is_stream": False,
                    "meta": {"_type": "gradio.FileData"}
                },
                False,
                42
            ],
            "event_data": None,
            "fn_index": 0,          # ← try 0 first (i2v_generation_async)
            "api_name": "/i2v_generation_async",
            "session_hash": session_hash,
            "trigger_id": 0
        },
            headers={"Content-Type": "application/json"})
    print(
        f"Submit status: {join_resp.status_code} | {join_resp.text[:300]}")

    if join_resp.status_code != 200:
        raise HTTPException(
            status_code=502, detail=f"Submit failed: {join_resp.text[:200]}")

        # ✅ Step 2: Listen to SSE stream for the async job completion
    print("Waiting for job to be queued...")
    async with client.stream(
        "GET",
        f"{HF_SPACE_URL}/gradio_api/queue/data",
        params={"session_hash": session_hash},
        timeout=60.0
    ) as stream:
        async for line in stream.aiter_lines():
            if line.startswith("data:"):
                event = json.loads(line[5:].strip())
                print(
                    f"Queue event: {event.get('msg')} | {str(event)[:200]}")
                if event.get("msg") == "process_completed":
                    break  # Job accepted, now poll /status_refresh

            # ✅ Step 3: Poll /status_refresh until video is ready
    print("Polling /status_refresh for video...")
    video_source_url = None
    for attempt in range(120):  # up to ~6 minutes
        await asyncio.sleep(3)

        status_session = uuid.uuid4().hex[:10]
        status_payload = {
            "data": [],
            "event_data": None,
            "api_name": "/status_refresh",
            "session_hash": status_session
        }

        status_resp = await client.post(
            f"{HF_SPACE_URL}/gradio_api/queue/join",
            json=status_payload,
            headers={"Content-Type": "application/json"}
        )

        async with client.stream(
            "GET",
            f"{HF_SPACE_URL}/gradio_api/queue/data",
            params={"session_hash": status_session},
            timeout=30.0
        ) as stream:
            async for line in stream.aiter_lines():
                if line.startswith("data:"):
                    event = json.loads(line[5:].strip())
                    msg = event.get("msg", "")
                    print(
                        f"Poll #{attempt+1} | {msg} | {str(event)[:300]}")

                    if msg == "process_completed":
                        data = event.get("output", {}).get("data", [])
                        print(f"Status data: {str(data)[:400]}")
                        # data[0] is the VideoData object
                        if data and isinstance(data[0], dict):
                            video_obj = data[0].get("video", {})
                            video_source_url = video_obj.get(
                                "url") or video_obj.get("path")
                        break

        if video_source_url:
            print(f"Got video URL: {video_source_url}")
            break

    if not video_source_url:
        raise HTTPException(
            status_code=504, detail="Timed out waiting for video. Try again.")

        # Fix relative URLs
    if video_source_url.startswith("/"):
        video_source_url = f"{HF_SPACE_URL}{video_source_url}"

    print(f"Downloading: {video_source_url}")
    video_response = await client.get(video_source_url)

    unique_filename = f"cloud_render_{uuid.uuid4().hex[:6]}.mp4"
    local_save_path = os.path.join(OUTPUT_VAULT_DIR, unique_filename)
    with open(local_save_path, "wb") as f:
        f.write(video_response.content)

    print(f"Saved: {unique_filename}")
    return {"success": True, "video_url": f"http://localhost:8000/media/{unique_filename}"}

    except HTTPException:
        raise
    except Exception as e:
        print(f"Exception: {str(e)}")
        return {"success": False, "error": str(e)}


@app.get("/debug/info")
async def debug_info():
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.get(f"{HF_SPACE_URL}/gradio_api/info")
        return resp.json()


@app.get("/media/{filename}")
def stream_downloaded_video(filename: str):
    target_file = os.path.join(OUTPUT_VAULT_DIR, filename)
    if os.path.exists(target_file):
        return FileResponse(target_file, media_type="video/mp4")
    raise HTTPException(status_code=404, detail="File not found.")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
