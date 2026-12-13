const assert=require('node:assert/strict'), E=require('./dist/engine');
const world=E.initial(), original=structuredClone(world);
const firm=w=>w.companies.find(c=>c.id==='PATH');
const branch=structuredClone(world);
firm(branch).project5={uplift:6,cost:4,lag:1,agent:8,seat:-6,start:world.year+1};
const base=E.run(world,5), trial=E.run(branch,5);
assert.deepEqual(world,original);
assert.deepEqual(trial,E.run(branch,5));
assert.equal(firm(base[1]).seat,firm(trial[1]).seat);
// Seat mix also evolves with the annual repricing decision after launch.
assert.ok(firm(base[2]).seat>firm(trial[2]).seat);
assert.ok(firm(base[1]).margin>firm(trial[1]).margin);
assert.ok(firm(base[5]).rev<firm(trial[5]).rev);
console.log('Isolated scenario passed',firm(base[5]).rev,firm(trial[5]).rev);
