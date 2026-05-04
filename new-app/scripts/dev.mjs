import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function runCommand(command, args, cwd) {
  const process = spawn(command, args, {
    stdio: 'inherit',
    shell: true,
    cwd,
  });

  process.on('error', (err) => {
    console.error(`Failed to start ${command}:`, err);
  });

  return process;
}

console.log('🚀 Starting Smart Expense Tracker (Frontend + Backend)...');

const nextProcess = runCommand('npm', ['run', 'dev:frontend'], rootDir);
const apiProcess = runCommand('npm', ['run', 'dev:backend'], rootDir);

process.on('SIGINT', () => {
  console.log('\nStopping processes...');
  nextProcess.kill();
  apiProcess.kill();
  process.exit();
});
