let timeZone = 'Africa/Johannesburg'; // South Africa's time zone
let options = {
  timeZone: timeZone,
  weekday: 'short',
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: true
};
let formatter = new Intl.DateTimeFormat('en-US', options);
let parts = formatter.formatToParts(new Date());
let dateMap = {};
parts.forEach(({ type, value }) => {
  dateMap[type] = value;
});
const date = `${dateMap.weekday} ${dateMap.month} ${dateMap.day} ${dateMap.year}`;
const time = `${dateMap.hour}:${dateMap.minute}:${dateMap.second} ${dateMap.dayPeriod}`;

module.exports = {date, time};