SCRATCH ?= $(HOME)/.cache/ai-journey-work/dev-site
DK2_MOD_REPO ?= $(HOME)/Games/Heroic/Dungeon Keeper 2
VENV := .venv
PORT ?= 8000
BIND ?= 127.0.0.1
# Only the files the deck ships are linked here, so the server never exposes research/ or .ssh/.
# serve only adds or replaces these links; it never deletes anything in this folder.
override SERVE_DIR := $(HOME)/.cache/ai-journey-work/serve
SHIPPED := index.html css js data assets dk2

.PHONY: data check shots markdown serve publish

$(VENV)/.installed: requirements.txt
	python3 -m venv $(VENV)
	$(VENV)/bin/pip install -q -r requirements.txt
	touch $@

data: $(VENV)/.installed
	$(VENV)/bin/python scripts/collect.py --repo "dk2-mod=$(DK2_MOD_REPO)"

check:
	for f in $$(find js data scripts -name '*.js'); do node --check $$f || exit 1; done
	node scripts/check.js

shots:
	SCRATCH=$(SCRATCH) scripts/shots.sh

# PRESENTATION.md and assets/slides for each deck, for the chart slides; needs Chrome and ImageMagick.
markdown:
	python3 scripts/markdown.py --scratch $(SCRATCH)

serve: $(VENV)/.installed
	mkdir -p "$(SERVE_DIR)"
	for f in $(SHIPPED); do ln -sfn "$(CURDIR)/$$f" "$(SERVE_DIR)/$$f" || exit 1; done
	@echo "Serving the decks at / and /dk2/ on http://$(BIND):$(PORT)/ (Ctrl+C stops it)"
	$(VENV)/bin/python scripts/serve.py $(PORT) --bind $(BIND) --directory "$(SERVE_DIR)"

# The public mirror in public/, deck files only (see scripts/publish.sh).
publish:
	scripts/publish.sh
