/* Fire Ticket Office settings.
   SEATS_URL is the Google Apps Script web app that holds the shared guest list.
   Inside claude.ai the page cannot reach Google, so it stays in preview mode there. */
var SEATS_URL = 'https://script.google.com/macros/s/AKfycbw6YfxgOnvhrDsvQ_dhgNXLR7o7zEzp91TSiQ9UUIqpDjBklimSWLbEQkIFOMpv64Msbw/exec';
window.SEATS_API = (window.claude || /claude/i.test(location.hostname)) ? '' : SEATS_URL;
