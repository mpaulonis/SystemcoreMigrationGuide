const form = document.querySelector('#lookup-controls');
const field = document.querySelector('#query');
const status = document.querySelector('#lookup-status');
const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const entries = [...document.querySelectorAll('.lookup-entry')].map((element) => ({
  element,
  text: normalize([...element.children].map((child) => child.textContent).join(' ') + ' ' + element.dataset.keywords),
}));
const groups = [...document.querySelectorAll('.lookup-group')].map((element) => ({
  element,
  entries: entries.filter((entry) => element.contains(entry.element)),
  menuLink: document.querySelector('.contents a[href="#' + element.id + '"]'),
}));

function update() {
  const query = normalize(field.value);
  const tokens = query ? query.split(' ') : [];
  let matches = 0;
  for (const { element, text } of entries) {
    element.hidden = !tokens.every((token) => text.includes(token));
    if (!element.hidden) matches++;
  }
  for (const { element, entries: members, menuLink } of groups) {
    element.hidden = members.every((member) => member.element.hidden);
    menuLink.closest('li').hidden = element.hidden;
  }
  status.textContent = matches
    ? matches + (matches === 1 ? ' entry' : ' entries') + (tokens.length ? ' found' : '')
    : 'No matches. Try a class name, task, or shorter error fragment.';
}

field.addEventListener('input', update);
form.addEventListener('submit', (event) => event.preventDefault());
form.addEventListener('reset', (event) => {
  event.preventDefault();
  field.value = '';
  update();
  field.focus();
});
window.addEventListener('hashchange', () => {
  const target = document.getElementById(window.location.hash.slice(1));
  if (!target || !target.closest('[hidden]')) return;
  field.value = '';
  update();
  target.scrollIntoView();
});
form.hidden = false;
update();
