#include <stdio.h>
#include <string.h>
#include <ctype.h>

#include "disk_io_monitor.h"

int read_disk_counters(struct DiskCounters *counters)
{
    if (counters == NULL)
    {
        return 0;
    }

    FILE *file = fopen("/proc/diskstats", "r");

    if (file == NULL)
    {
        return 0;
    }

    char line[512];
    int found = 0;

    while (fgets(line, sizeof(line), file) != NULL)
    {
        unsigned int major_number;
        unsigned int minor_number;
        char device_name[64];
        unsigned long long reads;
        unsigned long long reads_merged;
        unsigned long long sectors_read;
        unsigned long long read_time;
        unsigned long long writes;
        unsigned long long writes_merged;
        unsigned long long sectors_written;

        int result = sscanf(
            line,
            "%u %u %63s %llu %llu %llu %llu %llu %llu %llu",
            &major_number,
            &minor_number,
            device_name,
            &reads,
            &reads_merged,
            &sectors_read,
            &read_time,
            &writes,
            &writes_merged,
            &sectors_written
        );

        if (result != 10)
        {
            continue;
        }

        /* Ignore loop devices, optical drives and partitions. */
        if (strncmp(device_name, "loop", 4) == 0 ||
            strncmp(device_name, "ram", 3) == 0 ||
            strncmp(device_name, "sr", 2) == 0)
        {
            continue;
        }

                /* Detect partitions using sysfs instead of device-name patterns. */
        char partition_path[256];

        snprintf(
            partition_path,
            sizeof(partition_path),
            "/sys/class/block/%s/partition",
            device_name
        );

        FILE *partition_file = fopen(partition_path, "r");

        if (partition_file != NULL)
        {
            fclose(partition_file);
            continue;
        }

        (void)major_number;
        (void)minor_number;

        counters->sectors_read = sectors_read;
        counters->sectors_written = sectors_written;
        found = 1;
        break;
    }

    fclose(file);

    return found;
}

int calculate_disk_io_speed(
    struct DiskCounters *previous,
    struct DiskCounters *current,
    double interval_seconds,
    struct DiskIOStats *result)
{
    if (previous == NULL ||
        current == NULL ||
        result == NULL)
    {
        return 0;
    }

    if (interval_seconds <= 0.0)
    {
        return 0;
    }

    if (current->sectors_read < previous->sectors_read ||
        current->sectors_written < previous->sectors_written)
    {
        return 0;
    }

    unsigned long long read_difference =
        current->sectors_read - previous->sectors_read;

    unsigned long long write_difference =
        current->sectors_written - previous->sectors_written;

    double read_bytes = read_difference * 512.0;
    double write_bytes = write_difference * 512.0;

    result->read_speed_kbps =
        read_bytes / 1024.0 / interval_seconds;

    result->write_speed_kbps =
        write_bytes / 1024.0 / interval_seconds;

    return 1;
}
