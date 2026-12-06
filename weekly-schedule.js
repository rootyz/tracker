// Sunday first, matching the browser's local weekday.
globalThis.ascentSessionFor = function(day, location) {
  const home = [null, 'atHome', null, null, 'atHome', null, 'atHome'];
  const gym = [null, 'climbA', 'strengthA', 'move', 'climbB', null, 'strengthB'];
  return (location === 'home' ? home : gym)[new Date(day + 'T12:00:00').getDay()];
};
