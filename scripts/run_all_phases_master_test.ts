import { spawn, execSync, ChildProcess } from 'child_process';

let backendProcess: ChildProcess | null = null;

function killProcess(proc: ChildProcess | null) {
  if (proc && proc.pid) {
    try {
      execSync(`taskkill /PID ${proc.pid} /T /F`);
      console.log(`[CLEANUP] Killed process tree for PID ${proc.pid}`);
    } catch (e) {
      // process might have already exited
    }
  }
}

async function waitForHttp(url: string, timeoutMs: number = 30000): Promise<boolean> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status === 200 || res.status === 304) {
        return true;
      }
    } catch (e) {
      // wait and retry
    }
    await new Promise((r) => setTimeout(r, 600));
  }
  return false;
}

const TEST_SCRIPTS = [
  { phase: 'Phase 1: Student CRM & Admissions', script: 'scripts/test_admissions.ts' },
  { phase: 'Phase 2: Timetable & Resource Allocation', script: 'scripts/test_timetable.ts' },
  { phase: 'Phase 3: Financial & Accounting Expansion', script: 'scripts/test_finance.ts' },
  { phase: 'Phase 4: Document Vault & Online Certificates', script: 'scripts/test_certificates.ts' },
  { phase: 'Phase 5: Campus Living, Mess, Library & Transport', script: 'scripts/test_campus_services.ts' },
  { phase: 'Phase 6: Placements, ATS Resumes & Alumni Network', script: 'scripts/test_placement.ts' },
  { phase: 'Phase 7: Outcome-Based Education (OBE) & Degree Pathway DAG', script: 'scripts/test_obe.ts' },
  { phase: 'Phase 8: Cryptographic Exam Vault & Knapsack Synthesizer', script: 'scripts/test_crypto_exam.ts' },
  { phase: 'Phase 9: Retention Sentinel & Faculty Workload Equilibrium', script: 'scripts/test_sentinel.ts' },
  { phase: 'Phase 10: Student Welfare Micro-Grant & Campus Voucher Arbiter', script: 'scripts/test_welfare.ts' },
  { phase: 'Academic Assessments, In-Place Attendance & Study Notes', script: 'scripts/test_academic_assessments_and_notes.ts' },
  { phase: 'Staff Privileges, Placement Drive Addition & Dual-Pillar Resume Auditing', script: 'scripts/test_staff_and_resume_system.ts' },
];

async function main() {
  console.log('========================================================================');
  console.log('       ACADEMIA-X ALL-PHASE MASTER INTEGRATION TEST SUITE (1-10)        ');
  console.log('========================================================================\n');

  try {
    console.log('[STEP 1/2] Starting Backend Server (Port 3000)...');
    backendProcess = spawn('npx.cmd', ['tsx', 'server/index.ts'], {
      cwd: process.cwd(),
      stdio: ['ignore', 'inherit', 'inherit'],
      shell: true,
      env: { ...process.env, PORT: '3000', NODE_ENV: 'development' },
    });

    const ready = await waitForHttp('http://localhost:3000/api/health', 30000);
    if (!ready) throw new Error('Backend failed to start within 30s');
    console.log('  [READY] Backend server is operational!\n');

    console.log('[STEP 2/2] Running All 10 Test Suites Sequentially...\n');
    let passedCount = 0;

    for (let i = 0; i < TEST_SCRIPTS.length; i++) {
      const { phase, script } = TEST_SCRIPTS[i];
      console.log(`>>> [RUNNING ${i + 1}/${TEST_SCRIPTS.length}] ${phase} (${script})...`);
      execSync(`npx.cmd tsx ${script}`, { stdio: 'inherit' });
      passedCount++;
      console.log(`>>> [COMPLETED ${i + 1}/${TEST_SCRIPTS.length}] ${phase} PASSED!\n`);
    }

    console.log('========================================================================');
    console.log(`  ALL TEST SUITES PASSED WITH 100% SUCCESS (${passedCount}/${TEST_SCRIPTS.length})!`);
    console.log('========================================================================\n');
  } catch (err: any) {
    console.error('\n[MASTER TEST SUITE RUNNER FAILURE]', err);
    process.exitCode = 1;
  } finally {
    console.log('[CLEANUP] Terminating backend server cleanly...');
    killProcess(backendProcess);
    console.log('[CLEANUP] Done. No processes left running.');
  }
}

main();
