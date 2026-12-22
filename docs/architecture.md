
# Solution Architecture

## Presentation Tier

- React frontend
- Nginx reverse proxy

## Application Tier

- Python FastAPI authentication service
- Python FastAPI product service
- Go shopping cart service
- Go order and simulated payment service

## Data Tier

- PostgreSQL: authentication and orders
- MySQL: products and categories
- Redis: shopping cart

## Deployment Environments

| Environment | Host Port |
|---|---|
| Development | 8081 |
| Testing | 8082 |
| Simulated Production | 8083 |

## Infrastructure Strategy

AWS API exercises:
- Floci
- AWS CLI
- Terraform

Actual local application deployment:
- Docker
- Docker Compose
- Kubernetes

## Security Requirements

- Private database networks
- No public database ports
- Environment-specific configurations
- No credentials committed to Git

## Architecture Status

Proposed design.
Implementation and testing pending.
