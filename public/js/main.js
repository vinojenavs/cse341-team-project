const hookRegionSorter = () => {
    const regionSelect = document.getElementById('region-filter');
    if (regionSelect) {
        regionSelect.addEventListener('change', () => {
            const selectedRegion = regionSelect.value;
            const url = new URL(window.location.href);

            if (selectedRegion && selectedRegion !== 'all') {
                url.searchParams.set('region', selectedRegion);
            } else {
                url.searchParams.delete('region');
            }

            window.location.href = url.toString();
        });
    }
};

const hookSeasonSorter = () => {
    const seasonSelect = document.getElementById('season-filter');
    if (seasonSelect) {
        seasonSelect.addEventListener('change', () => {
            const selectedSeason = seasonSelect.value;
            const url = new URL(window.location.href);

            if (selectedSeason && selectedSeason !== 'all') {
                url.searchParams.set('season', selectedSeason);
            } else {
                url.searchParams.delete('season');
            }

            window.location.href = url.toString();
        });
    }
};

const hookTrainsCatalog = async () => {
    const listEl = document.getElementById('trains-list');
    const templateEl = document.getElementById('train-card-template');
    const loadingEl = document.getElementById('trains-loading');
    const errorEl = document.getElementById('trains-error');
    const paginationEl = document.getElementById('trains-pagination');
    const prevButton = document.getElementById('trains-prev');
    const nextButton = document.getElementById('trains-next');
    const statusEl = document.getElementById('trains-page-status');
    const limitSelect = document.getElementById('trains-limit');
    const searchInput = document.getElementById('trains-search');
    const typeSelect = document.getElementById('trains-type');
    const powerSelect = document.getElementById('trains-power');
    const sortSelect = document.getElementById('trains-sort');
    const resetButton = document.getElementById('trains-reset');

    if (!listEl || !templateEl) {
        return;
    }

    const state = {
        page: 1,
        limit: limitSelect ? Number(limitSelect.value) : 10,
        q: '',
        type: '',
        powerSource: '',
        sort: sortSelect ? sortSelect.value : 'name',
    };

    let optionsLoaded = false;

    const populateFilterOptions = (trains) => {
        if (optionsLoaded) {
            return;
        }

        const types = [...new Set(trains.map((t) => t.type).filter(Boolean))].sort((a, b) =>
            a.localeCompare(b)
        );
        const powers = [...new Set(trains.map((t) => t.powerSource).filter(Boolean))].sort((a, b) =>
            a.localeCompare(b)
        );

        if (typeSelect) {
            types.forEach((value) => {
                const option = document.createElement('option');
                option.value = value;
                option.textContent = value;
                typeSelect.appendChild(option);
            });
        }

        if (powerSelect) {
            powers.forEach((value) => {
                const option = document.createElement('option');
                option.value = value;
                option.textContent = value;
                powerSelect.appendChild(option);
            });
        }

        optionsLoaded = true;
    };

    const renderTrains = (trains) => {
        if (trains.length === 0) {
            listEl.replaceChildren();
            const emptyMsg = document.createElement('p');
            emptyMsg.textContent = 'No trains match your current search or filters.';
            listEl.appendChild(emptyMsg);
            return;
        }

        const fragment = document.createDocumentFragment();

        trains.forEach((train) => {
            const card = templateEl.content.cloneNode(true);
            const imageEl = card.querySelector('[data-field="image"]');

            imageEl.src = train.imageUrl;
            imageEl.alt = train.imageAlt || `${train.name} train`;

            card.querySelector('[data-field="name"]').textContent = train.name;
            card.querySelector('[data-field="operator"]').textContent = train.operator;
            card.querySelector('[data-field="type"]').textContent = train.type;
            card.querySelector('[data-field="speed"]').textContent = `${train.maxSpeedKmh} km/h`;
            card.querySelector('[data-field="seats"]').textContent = `${train.capacity} seats`;
            card.querySelector('[data-field="power"]').textContent = train.powerSource;
            card.querySelector('[data-field="description"]').textContent = train.description;
            card.querySelector('[data-field="best-for"]').textContent = train.bestFor;

            fragment.appendChild(card);
        });

        listEl.replaceChildren(fragment);
    };

    const renderPagination = (meta) => {
        if (!paginationEl || !meta) {
            return;
        }

        paginationEl.hidden = false;
        statusEl.textContent = `Page ${meta.page} of ${Math.max(meta.totalPages, 1)} (${meta.total} total)`;
        prevButton.disabled = !meta.hasPreviousPage;
        nextButton.disabled = !meta.hasNextPage;
    };

    const buildQueryParams = () => {
        const params = new URLSearchParams({
            page: String(state.page),
            limit: String(state.limit),
            sort: state.sort,
        });

        if (state.q) {
            params.set('q', state.q);
        }
        if (state.type) {
            params.set('type', state.type);
        }
        if (state.powerSource) {
            params.set('powerSource', state.powerSource);
        }

        return params;
    };

    const loadTrains = async () => {
        if (loadingEl) {
            loadingEl.hidden = false;
        }
        if (errorEl) {
            errorEl.hidden = true;
        }

        try {
            const params = buildQueryParams();
            const response = await fetch(`/api/trains?${params}`);
            if (!response.ok) {
                throw new Error(`Failed to load trains (${response.status})`);
            }

            const payload = await response.json();
            const trains = payload.trains || [];

            populateFilterOptions(trains);
            renderTrains(trains);
            renderPagination(payload.meta);
        } catch (error) {
            if (errorEl) {
                errorEl.hidden = false;
                errorEl.textContent = 'Unable to load trains right now. Please try again in a moment.';
            }
        } finally {
            if (loadingEl) {
                loadingEl.hidden = true;
            }
        }
    };

    let searchTimer = null;
    if (searchInput) {
        searchInput.addEventListener('input', () => {
            clearTimeout(searchTimer);
            searchTimer = setTimeout(() => {
                state.q = searchInput.value.trim();
                state.page = 1;
                loadTrains();
            }, 250);
        });
    }

    if (typeSelect) {
        typeSelect.addEventListener('change', () => {
            state.type = typeSelect.value;
            state.page = 1;
            loadTrains();
        });
    }

    if (powerSelect) {
        powerSelect.addEventListener('change', () => {
            state.powerSource = powerSelect.value;
            state.page = 1;
            loadTrains();
        });
    }

    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            state.sort = sortSelect.value;
            state.page = 1;
            loadTrains();
        });
    }

    if (resetButton) {
        resetButton.addEventListener('click', () => {
            state.q = '';
            state.type = '';
            state.powerSource = '';
            state.sort = 'name';
            state.page = 1;

            if (searchInput) searchInput.value = '';
            if (typeSelect) typeSelect.value = '';
            if (powerSelect) powerSelect.value = '';
            if (sortSelect) sortSelect.value = 'name';

            loadTrains();
        });
    }

    if (prevButton) {
        prevButton.addEventListener('click', () => {
            if (state.page > 1) {
                state.page -= 1;
                loadTrains();
            }
        });
    }

    if (nextButton) {
        nextButton.addEventListener('click', () => {
            state.page += 1;
            loadTrains();
        });
    }

    if (limitSelect) {
        limitSelect.addEventListener('change', () => {
            state.limit = Number(limitSelect.value);
            state.page = 1;
            loadTrains();
        });
    }

    await loadTrains();
};

document.addEventListener('DOMContentLoaded', () => {
    hookRegionSorter();
    hookSeasonSorter();
    hookTrainsCatalog();
});