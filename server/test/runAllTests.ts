import { verifyDatabase } from '../db/verify';
import { runTestSuite } from './apiSimulation';
import { closeDb } from '../db/connection';

async function main() {
  console.log('####################################################');
  console.log('#   ACADEMIAX AI - COMPREHENSIVE TEST SUITE        #');
  console.log('####################################################\n');

  try {
    // 1. Run DB and Seed Verification
    console.log('>>> STAGE 1: Database Schema & Indian Engineering Seed Verification');
    const dbOk = await verifyDatabase();
    if (!dbOk) {
      throw new Error('Database verification failed');
    }

    // 2. Run API Simulation Matrix (AUTH-01..03, STU-01..05, FAC-01..05, DOUBT-01..03, HOD-01..02, ADM-01..03, AI-NET-01)
    console.log('\n>>> STAGE 2: Simulation Test Matrix (Phases 1-4: AUTH, STU, FAC, DOUBT, HOD, ADM, AI)');
    const apiOk = await runTestSuite();
    if (!apiOk) {
      throw new Error('API simulation test matrix failed');
    }

    console.log('####################################################');
    console.log('#   ALL STAGES PASSED CLEANLY (EXIT CODE 0)        #');
    console.log('####################################################');
    closeDb();
    process.exit(0);
  } catch (err: any) {
    console.error('\n[SUITE EXECUTION ERROR]', err.message || err);
    closeDb();
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
