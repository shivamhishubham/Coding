#include <stdio.h>
#include <time.h>

#include "../../include/core/logger.h"

static void print_timestamp(void)
{
    time_t now = time(NULL);
    struct tm* t = localtime(&now);

    printf("[%02d:%02d:%02d] ",
           t->tm_hour,
           t->tm_min,
           t->tm_sec);
}

void log_info(const char* message)
{
    print_timestamp();
    printf("[INFO] %s\n", message);
}

void log_warn(const char* message)
{
    print_timestamp();
    printf("[WARN] %s\n", message);
}

void log_error(const char* message)
{
    print_timestamp();
    printf("[ERROR] %s\n", message);
}