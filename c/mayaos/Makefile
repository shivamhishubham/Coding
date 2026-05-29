CC = gcc

CFLAGS = -Wall -Wextra -std=c11 -Iinclude

SRC = src/main.c

OUT = build/maya.exe

all:
	if not exist build mkdir build
	$(CC) $(CFLAGS) $(SRC) -o $(OUT)

run: all
	$(OUT)

clean:
	if exist build rmdir /s /q build