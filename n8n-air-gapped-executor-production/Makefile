# Production Makefile for n8n Air-Gapped Code Executor

.PHONY: help build start stop logs test install-node

COMPOSE_FILE = docker-compose.yml

# Colors for output
GREEN = \033[0;32m
YELLOW = \033[1;33m
NC = \033[0m

help: ## Show this help message
	@echo "$(GREEN)n8n Air-Gapped Code Executor$(NC)"
	@echo ""
	@echo "$(YELLOW)Available commands:$(NC)"
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  $(GREEN)%-15s$(NC) %s\n", $$1, $$2}' $(MAKEFILE_LIST)

build: ## Build all services
	@echo "$(GREEN)Building services...$(NC)"
	docker-compose build
	@echo "$(GREEN)Build complete!$(NC)"

start: ## Start all services
	@echo "$(GREEN)Starting services...$(NC)"
	docker-compose up -d
	@echo "$(GREEN)Services started!$(NC)"
	@echo "Orchestrator: http://localhost:3000"
	@echo "Node.js Executor: http://localhost:3001" 
	@echo "Python Executor: http://localhost:3002"

stop: ## Stop all services
	@echo "$(GREEN)Stopping services...$(NC)"
	docker-compose down
	@echo "$(GREEN)Services stopped!$(NC)"

logs: ## Show logs
	docker-compose logs -f

test: ## Run tests
	@echo "$(GREEN)Testing services...$(NC)"
	@curl -s http://localhost:3000/health || echo "Orchestrator not running"
	@curl -s http://localhost:3001/health || echo "Node.js executor not running"
	@curl -s http://localhost:3002/health || echo "Python executor not running"

install-node: ## Install n8n custom node
	@echo "$(GREEN)Installing n8n node...$(NC)"
	@./scripts/install-node.sh

health: ## Check service health
	@curl -s http://localhost:3000/health | jq .

clean: ## Clean up Docker resources
	docker-compose down -v --remove-orphans
	docker system prune -f

.DEFAULT_GOAL := help