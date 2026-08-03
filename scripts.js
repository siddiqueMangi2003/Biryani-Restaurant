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

    initialiseConcierge();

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

function initialiseConcierge() {
    var shell = document.createElement('aside');
    shell.className = 'concierge-shell';
    shell.innerHTML = `
        <button class="concierge-launcher" type="button" aria-expanded="false" aria-controls="concierge-panel">
            <i class="fa-solid fa-comments" aria-hidden="true"></i>
            <span>Ask our concierge</span>
        </button>
        <section class="concierge-panel" id="concierge-panel" aria-label="Biryani House concierge" hidden>
            <header class="concierge-header">
                <div><strong>Biryani Concierge</strong><small>Menu and visit guidance</small></div>
                <button class="concierge-close" type="button" aria-label="Close concierge">&times;</button>
            </header>
            <div class="concierge-messages" role="log" aria-live="polite">
                <p class="concierge-message assistant">Welcome! I can recommend a biryani or help with locations and reservations.</p>
            </div>
            <div class="concierge-suggestions" aria-label="Suggested questions">
                <button type="button">Which dish is mild?</button>
                <button type="button">Where are you located?</button>
            </div>
            <form class="concierge-form">
                <label class="sr-only" for="concierge-input">Message the concierge</label>
                <input id="concierge-input" maxlength="1000" autocomplete="off" placeholder="Ask about our biryanis…" required>
                <button type="submit" aria-label="Send message"><i class="fa-solid fa-paper-plane" aria-hidden="true"></i></button>
            </form>
            <p class="concierge-note">For allergies, always confirm ingredients with the restaurant.</p>
        </section>`;
    document.body.appendChild(shell);

    var launcher = shell.querySelector('.concierge-launcher');
    var panel = shell.querySelector('.concierge-panel');
    var close = shell.querySelector('.concierge-close');
    var form = shell.querySelector('.concierge-form');
    var input = shell.querySelector('#concierge-input');
    var messagesElement = shell.querySelector('.concierge-messages');
    var history = [];

    function setOpen(open) {
        panel.hidden = !open;
        launcher.setAttribute('aria-expanded', String(open));
        launcher.querySelector('span').textContent = open ? 'Close concierge' : 'Ask our concierge';
        if (open) input.focus();
    }

    function addMessage(content, role) {
        var message = document.createElement('p');
        message.className = 'concierge-message ' + role;
        message.textContent = content;
        messagesElement.appendChild(message);
        messagesElement.scrollTop = messagesElement.scrollHeight;
        return message;
    }

    async function sendMessage(content) {
        var clean = content.trim();
        if (!clean) return;
        addMessage(clean, 'user');
        history.push({ role: 'user', content: clean });
        input.value = '';
        input.disabled = true;
        var pending = addMessage('Thinking…', 'assistant pending');

        try {
            var apiBase = window.BIRYANI_API_BASE_URL || '';
            var response = await fetch(apiBase + '/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: history.slice(-10) })
            });
            var responseText = await response.text();
            var payload;
            try {
                payload = JSON.parse(responseText);
            } catch (_parseError) {
                throw new Error('The concierge service is not connected yet. Please try again later.');
            }
            if (!response.ok) throw new Error(payload.error || 'Unable to reach the concierge.');
            pending.textContent = payload.reply;
            pending.classList.remove('pending');
            history.push({ role: 'assistant', content: payload.reply });
        } catch (error) {
            pending.textContent = error.message === 'Failed to fetch'
                ? 'The concierge service is currently unavailable. Please try again later.'
                : (error.message || 'The concierge is temporarily unavailable.');
            pending.classList.remove('pending');
            pending.classList.add('error');
        } finally {
            input.disabled = false;
            input.focus();
        }
    }

    launcher.addEventListener('click', function () { setOpen(panel.hidden); });
    close.addEventListener('click', function () { setOpen(false); });
    form.addEventListener('submit', function (event) {
        event.preventDefault();
        sendMessage(input.value);
    });
    shell.querySelectorAll('.concierge-suggestions button').forEach(function (button) {
        button.addEventListener('click', function () { sendMessage(button.textContent); });
    });
}
