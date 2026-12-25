import { getDb } from '../server/db/connection';
const db = getDb();
console.log('Hostel Allocations:', db.prepare('SELECT * FROM hostel_allocations').all());
console.log('Transport Passes:', db.prepare('SELECT * FROM transport_passes').all());
console.log('Fee Records:', db.prepare('SELECT * FROM fee_records').all());

