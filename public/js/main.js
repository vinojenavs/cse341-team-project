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

const hookUserBookings = async () => {
    const listEl = document.getElementById('bookings-list');
    const loadingEl = document.getElementById('bookings-loading');
    const emptyEl = document.getElementById('bookings-empty');
    const errorEl = document.getElementById('bookings-error');

    if (!listEl) {
        return;
    }

    try {
        const response = await fetch('/api/bookings/mine');
        if (!response.ok) {
            throw new Error(`Failed to load bookings (${response.status})`);
        }

        const { bookings = [] } = await response.json();
        const fragment = document.createDocumentFragment();

        bookings.forEach((booking) => {
            const item = document.createElement('li');
            item.className = 'dashboard-booking';

            const title = document.createElement('h3');
            const link = document.createElement('a');
            link.href = `/trips/confirmation/${encodeURIComponent(booking.id)}`;
            link.textContent = `Booking ${booking.id}`;
            title.append(link);

            const meta = document.createElement('p');
            meta.className = 'booking-meta';
            const travelDay = booking.selectedDay || 'Travel date unavailable';
            const ticketClass = booking.ticketClass || 'Ticket class unavailable';
            const bookedDate = booking.createdAt
                ? new Date(booking.createdAt).toLocaleDateString()
                : 'Booking date unavailable';
            meta.textContent = `${travelDay} | ${ticketClass} | ${booking.passengerCount} passenger(s) | Booked ${bookedDate}`;

            const passengers = document.createElement('p');
            passengers.textContent = (booking.passengers || [])
                .map(({ firstName, lastName }) => `${firstName || ''} ${lastName || ''}`.trim())
                .filter(Boolean)
                .join(', ');

            item.append(title, meta);
            if (passengers.textContent) {
                item.append(passengers);
            }
            fragment.append(item);
        });

        listEl.replaceChildren(fragment);
        if (emptyEl) {
            emptyEl.hidden = bookings.length !== 0;
        }
    } catch {
        if (errorEl) {
            errorEl.hidden = false;
            errorEl.textContent = 'Unable to load your bookings right now. Please try again later.';
        }
    } finally {
        if (loadingEl) {
            loadingEl.hidden = true;
        }
    }
};

const hookTripSchedules = () => {
    const schedulesEl = document.querySelector('.route-schedules[data-trip-id]');
    if (!schedulesEl) {
        return;
    }

    const tripId = schedulesEl.dataset.tripId;
    const monthSelect = document.getElementById('schedule-month');
    const listEl = document.getElementById('schedules-list');
    const templateEl = document.getElementById('schedule-card-template');
    const loadingEl = document.getElementById('schedules-loading');
    const errorEl = document.getElementById('schedules-error');
    const emptyEl = document.getElementById('schedules-empty');

    const loadSchedules = async () => {
        loadingEl.hidden = false;
        errorEl.hidden = true;
        emptyEl.hidden = true;
        listEl.replaceChildren();

        const month = monthSelect ? monthSelect.value : '';
        const url = `/api/trips/${encodeURIComponent(tripId)}/schedules${month ? `?month=${encodeURIComponent(month)}` : ''}`;

        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Failed to load schedules (${response.status})`);
            }

            const { schedules = [] } = await response.json();
            const fragment = document.createDocumentFragment();

            schedules.forEach((schedule) => {
                const card = templateEl.content.cloneNode(true);
                card.querySelector('[data-field="departure"]').textContent = schedule.departureTime;
                card.querySelector('[data-field="arrival"]').textContent = schedule.arrivalTime;

                const daysEl = card.querySelector('[data-field="days"]');
                (schedule.daysOfWeek || []).forEach((day) => {
                    const badge = document.createElement('span');
                    badge.className = 'day-badge';
                    badge.textContent = day.substring(0, 3);
                    daysEl.append(badge);
                });

                card.querySelector('[data-field="booking-link"]').href = `/trips/booking/${encodeURIComponent(schedule.id)}`;
                fragment.append(card);
            });

            listEl.replaceChildren(fragment);
            emptyEl.hidden = schedules.length !== 0;
        } catch {
            errorEl.hidden = false;
            errorEl.textContent = 'Unable to load schedules right now.';
        } finally {
            loadingEl.hidden = true;
        }
    };

    if (monthSelect) {
        monthSelect.addEventListener('change', loadSchedules);
    }
    loadSchedules();
};

const hookAdminBookings = async () => {
    const listEl = document.getElementById('bookings-admin-list');
    if (!listEl) {
        return;
    }

    const loadingEl = document.getElementById('bookings-admin-loading');
    const errorEl = document.getElementById('bookings-admin-error');

    try {
        const response = await fetch('/api/bookings');
        if (!response.ok) {
            throw new Error(`Failed to load bookings (${response.status})`);
        }

        const { bookings = [] } = await response.json();
        listEl.innerHTML = '';

        bookings.forEach((booking) => {
            const row = document.createElement('tr');
            const values = [
                booking.id,
                booking.selectedDay || '',
                booking.ticketClass || '',
                Array.isArray(booking.passengers) ? booking.passengers.length : 0,
                booking.createdAt ? new Date(booking.createdAt).toLocaleDateString() : ''
            ];

            values.forEach((value) => {
                const cell = document.createElement('td');
                cell.textContent = value;
                row.append(cell);
            });
            listEl.append(row);
        });

        if (bookings.length === 0) {
            const row = document.createElement('tr');
            const cell = document.createElement('td');
            cell.colSpan = 5;
            cell.textContent = 'No bookings found.';
            row.append(cell);
            listEl.append(row);
        }
    } catch {
        if (errorEl) {
            errorEl.hidden = false;
            errorEl.textContent = 'Unable to load bookings right now.';
        }
    } finally {
        if (loadingEl) {
            loadingEl.hidden = true;
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    hookRegionSorter();
    hookSeasonSorter();
    hookTrainsCatalog();
    hookUserBookings();
    hookTripSchedules();
    hookAdminBookings();
});