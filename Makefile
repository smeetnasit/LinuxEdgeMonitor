
CC = gcc

CFLAGS = -Wall -Wextra -std=c11 -Iagent/include $(shell pkg-config --cflags libcurl)
DEPFLAGS = -MMD -MP

PYTHON = .venv/bin/python

TARGET = agent/bin/linux_edge_agent

TEST_TARGET = agent/bin/test_cpu_monitor
MEMORY_TEST_TARGET = agent/bin/test_memory_monitor
DISK_SPACE_TEST_TARGET = agent/bin/test_disk_space_monitor
DISK_IO_TEST_TARGET = agent/bin/test_disk_io_monitor
METRICS_VALIDATION_TEST_TARGET = agent/bin/test_metrics_validation

OBJ_DIR = agent/obj
BIN_DIR = agent/bin

SOURCES = agent/src/main.c \
          agent/src/cpu_monitor.c \
          agent/src/memory_monitor.c \
          agent/src/disk_space_monitor.c \
          agent/src/disk_io_monitor.c \
          agent/src/json_output.c \
          agent/src/http_client.c \
          agent/src/metrics_validation.c

OBJECTS = $(SOURCES:agent/src/%.c=$(OBJ_DIR)/%.o)

DEPFILES = $(OBJECTS:.o=.d)

$(OBJ_DIR):
	mkdir -p $@

$(BIN_DIR):
	mkdir -p $@

all: $(TARGET)

setup:
	python3 -m venv .venv
	$(PYTHON) -m pip install -r requirements.txt

$(TARGET): $(OBJECTS) | $(BIN_DIR)
	$(CC) $(OBJECTS) -o $(TARGET) $(shell pkg-config --libs libcurl)

$(OBJ_DIR)/%.o: agent/src/%.c | $(OBJ_DIR)
	$(CC) $(CFLAGS) $(DEPFLAGS) -c $< -o $@

test: $(TEST_TARGET) $(MEMORY_TEST_TARGET) $(DISK_SPACE_TEST_TARGET) $(DISK_IO_TEST_TARGET) $(METRICS_VALIDATION_TEST_TARGET) $(TARGET)
	./$(TEST_TARGET)
	./$(MEMORY_TEST_TARGET)
	./$(DISK_SPACE_TEST_TARGET)
	./$(DISK_IO_TEST_TARGET)
	./$(METRICS_VALIDATION_TEST_TARGET)
	$(PYTHON) tests/validate_metrics.py tests/fixtures/metrics_samples.jsonl
	$(PYTHON) tests/test_integration.py
	$(PYTHON) tests/test_negative_integration.py
	$(PYTHON) tests/validate_metrics.py tests/fixtures/metrics_samples.jsonl

$(TEST_TARGET): tests/test_cpu_monitor.c agent/src/cpu_monitor.c agent/include/cpu_monitor.h | $(BIN_DIR)
	$(CC) $(CFLAGS) tests/test_cpu_monitor.c agent/src/cpu_monitor.c -o $@

$(MEMORY_TEST_TARGET): tests/test_memory_monitor.c agent/src/memory_monitor.c agent/include/memory_monitor.h | $(BIN_DIR)
	$(CC) $(CFLAGS) tests/test_memory_monitor.c agent/src/memory_monitor.c -o $@

$(DISK_SPACE_TEST_TARGET): tests/test_disk_space_monitor.c agent/src/disk_space_monitor.c agent/include/disk_space_monitor.h | $(BIN_DIR)
	$(CC) $(CFLAGS) tests/test_disk_space_monitor.c agent/src/disk_space_monitor.c -o $@

$(DISK_IO_TEST_TARGET): tests/test_disk_io_monitor.c agent/src/disk_io_monitor.c agent/include/disk_io_monitor.h | $(BIN_DIR)
	$(CC) $(CFLAGS) tests/test_disk_io_monitor.c agent/src/disk_io_monitor.c -o $@
$(METRICS_VALIDATION_TEST_TARGET): tests/test_metrics_validation.c agent/src/metrics_validation.c agent/include/metrics_validation.h | $(BIN_DIR)
	$(CC) $(CFLAGS) tests/test_metrics_validation.c agent/src/metrics_validation.c -o $@

-include $(DEPFILES)

clean:
	rm -f $(OBJ_DIR)/*.o $(OBJ_DIR)/*.d $(TARGET) $(TEST_TARGET) $(MEMORY_TEST_TARGET) $(DISK_SPACE_TEST_TARGET) $(DISK_IO_TEST_TARGET) $(METRICS_VALIDATION_TEST_TARGET)

.PHONY: all setup test clean

