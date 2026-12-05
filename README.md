# LinuxEdgeMonitor

A Linux system monitoring project that collects device performance metrics and sends them to an ASP.NET Core REST API for storage and visualization.

## Features

- CPU usage monitoring
- RAM usage monitoring
- Disk space monitoring
- Disk read/write speed monitoring
- JSON metrics generation and validation
- Secure HTTPS communication
- ASP.NET Core REST API
- Database integration
- Live web dashboard
- Device online/offline detection
- Automated unit and integration testing
- GitHub Actions CI/CD

## Architecture

Linux Device → C Monitoring Agent → HTTPS REST API → Database → Web Dashboard

## Technology Stack

- C
- Linux
- C# and ASP.NET Core
- .NET 9
- SQL
- HTML, CSS and JavaScript
- Python 3
- GCC and Make
- JSON Schema
- Git and GitHub Actions

## Project Structure

- `agent/` – Linux monitoring agent
- `backend/` – ASP.NET Core backend
- `tests/` – Automated tests
- `docs/` – Metrics JSON schema
- `.github/workflows/` – CI/CD configuration

## Build and Run

Install dependencies:

```bash
sudo apt update
sudo apt install -y build-essential pkg-config libcurl4-openssl-dev python3 python3-venv


Clone the repository:
git clone https://github.com/smeetnasit/LinuxEdgeMonitor.git
cd LinuxEdgeMonitor


Install Python dependencies:
make setup


Build the monitoring agent:
make


Run the agent:
./agent/bin/linux_edge_agent


Press Ctrl+C to stop the agent.
Backend
Open backend/LinuxEdgeMonitor.sln in Visual Studio.

Configure the database connection and development HTTPS certificate, then build and run LinuxEdgeMonitor.API.

The development API uses HTTPS port 7069.

Dashboard:

https://localhost:7069/
API Endpoints
Method	Endpoint	Description
POST	/api/metrics	Submit device metrics
GET	/api/metrics/{deviceId}/latest	Get latest metrics
GET	/api/metrics/{deviceId}/history	Get metrics history

Dashboard
The dashboard displays:
- Device status
- CPU usage
- Memory usage
- Disk usage
- Agent version
- Last received timestamp
- Recent metrics history
The dashboard refreshes automatically every five seconds.

A device is considered online when its latest metric is no more than 15 seconds old.
Testing
Run the complete test suite:
make setup
make test


Tests include C unit tests, JSON Schema validation, integration tests and negative integration tests.
Continuous Integration
GitHub Actions automatically:
1. Installs Linux dependencies.
2. Configures Python and .NET.
3. Installs Python dependencies.
4. Builds and tests the C agent.
5. Restores the .NET solution.
6. Builds the .NET solution in Release mode.
GitHub Repository
https://github.com/smeetnasit/LinuxEdgeMonitor

