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

    if (!listEl || !templateEl) {
        return;
    }

    // The page and page size the user is looking at.
    const state = {
        page: 1,
        limit: limitSelect ? Number(limitSelect.value) : 10
    };

    const renderTrains = (trains) => {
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

    // Shows "Page X of Y" and turns the buttons on or off, using the meta from the API.
    const renderPagination = (meta) => {
        if (!paginationEl || !meta) {
            return;
        }

        paginationEl.hidden = false;
        statusEl.textContent = `Page ${meta.page} of ${Math.max(meta.totalPages, 1)}`;
        prevButton.disabled = !meta.hasPreviousPage;
        nextButton.disabled = !meta.hasNextPage;
    };

    const loadTrains = async () => {
        if (loadingEl) {
            loadingEl.hidden = false;
        }
        if (errorEl) {
            errorEl.hidden = true;
        }

        try {
            const params = new URLSearchParams({ page: state.page, limit: state.limit });
            const response = await fetch(`/api/trains?${params}`);
            if (!response.ok) {
                throw new Error(`Failed to load trains (${response.status})`);
            }

            const payload = await response.json();

            renderTrains(payload.trains || []);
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