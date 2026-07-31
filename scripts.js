document.addEventListener('DOMContentLoaded', function () {
    var now = new Date();
    var greeting = document.getElementById('greeting');

    if (greeting) {
        var hours = now.getHours();
        var message = hours < 12
            ? 'Good morning. Your next favourite biryani is waiting.'
            : hours < 18
                ? 'Good afternoon. Take a delicious pause with us.'
                : 'Good evening. Settle in for something special.';
        greeting.textContent = message;
    }

    document.querySelectorAll('[data-current-year]').forEach(function (element) {
        element.textContent = now.getFullYear();
    });

    var form = document.getElementById('reservation-form');
    if (!form) return;

    var fields = {
        guests: document.getElementById('reservation-guests'),
        date: document.getElementById('reservation-date'),
        time: document.getElementById('reservation-time'),
        location: document.getElementById('reservation-location')
    };
    var confirmation = document.getElementById('reservation-confirmation');

    var tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    fields.date.min = tomorrow.toISOString().split('T')[0];

    function updateSummary() {
        var guests = Number(fields.guests.value || 0);
        document.getElementById('summary-guests').textContent =
            guests ? guests + (guests === 1 ? ' guest' : ' guests') : 'Choose party size';
        document.getElementById('summary-date').textContent = fields.date.value
            ? new Date(fields.date.value + 'T12:00:00').toLocaleDateString(undefined, {
                weekday: 'short', month: 'short', day: 'numeric'
            })
            : 'Choose a date';
        document.getElementById('summary-time').textContent = fields.time.value || 'Choose a time';
        document.getElementById('summary-location').textContent =
            fields.location.value || 'Choose a location';
        var seating = form.querySelector('input[name="place"]:checked');
        document.getElementById('summary-seating').textContent =
            seating ? seating.value.charAt(0).toUpperCase() + seating.value.slice(1) : 'Indoor';
    }

    form.addEventListener('input', updateSummary);
    form.addEventListener('change', updateSummary);
    form.addEventListener('reset', function () {
        window.setTimeout(updateSummary, 0);
        confirmation.hidden = true;
    });

    form.addEventListener('submit', function (event) {
        event.preventDefault();
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        var name = document.getElementById('reservation-name').value.trim();
        var booking = {
            name: name,
            guests: fields.guests.value,
            date: fields.date.value,
            time: fields.time.value,
            location: fields.location.value
        };
        localStorage.setItem('biryaniHouseLastReservation', JSON.stringify(booking));
        confirmation.textContent = 'Thank you, ' + name +
            '. Your request has been saved for ' + fields.date.value +
            ' at ' + fields.time.value + '.';
        confirmation.hidden = false;
        confirmation.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    updateSummary();
});
