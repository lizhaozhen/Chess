# The one quality check that people, AI and CI all run.
check: lint typecheck test
lint:
	npm run lint
typecheck:
	npm run typecheck
test:
	npm test

# Run once in every new clone to turn on the pre-push check.
setup:
	git config core.hooksPath .githooks

.PHONY: check lint typecheck test setup
