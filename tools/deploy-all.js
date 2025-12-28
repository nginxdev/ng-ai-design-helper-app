const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');

const VERCEL_CONFIG_PATH = path.join(__dirname, '../vercel.json');
const DOT_VERCEL_PATH = path.join(__dirname, '../.vercel');

// Projects configuration
const PROJECTS = [
    {
        name: 'wuff-app',
        buildCommand: 'npm run build:secure'
    },
    {
        name: 'dev-wuff-app',
        buildCommand: 'npm run build'
    }
];

function runCommand(command) {
    console.log(`\n> ${command}`);
    try {
        execSync(command, { stdio: 'inherit' });
    } catch (error) {
        console.error(`Command failed: ${command}`);
        process.exit(1);
    }
}

function updateVercelConfig(buildCommand) {
    console.log(`\nUpdating vercel.json buildCommand to: "${buildCommand}"`);
    const config = JSON.parse(fs.readFileSync(VERCEL_CONFIG_PATH, 'utf8'));
    config.buildCommand = buildCommand;
    fs.writeFileSync(VERCEL_CONFIG_PATH, JSON.stringify(config, null, 2));
}

function cleanVercelState() {
    if (fs.existsSync(DOT_VERCEL_PATH)) {
        console.log('\nCleaning .vercel directory...');
        fs.rmSync(DOT_VERCEL_PATH, { recursive: true, force: true });
    }
}

async function deploy() {
    console.log('Starting Dual Deployment...');

    for (const project of PROJECTS) {
        console.log(`\n---------------------------------`);
        console.log(`Deploying ${project.name}...`);
        console.log(`---------------------------------`);

        // 1. Clean previous Vercel state to force fresh link
        cleanVercelState();

        // 2. Update configuration
        updateVercelConfig(project.buildCommand);

        // 3. Link project (requires manual or token auth, assuming user is logged in via CLI)
        // We use --yes to skip prompts, but we need to specify scope and project.
        // Since we can't easily script interactive linking without tokens or tricky logic,
        // we will rely on `vercel link` with flags if possible, or just `vercel --prod` with logic.

        // Vercel CLI allows `vercel link --project <name>` but usually prompts.
        // Best approach for automation without tokens is to rely on `vercel --prod` 
        // asking the right questions, but we want to SKIP that.

        // Use environment variable based linking if possible? No.
        // We will try `vercel link` with flags.
        // `npx vercel link --scope nginxdevs-projects --project ${project.name} --yes`

        try {
            runCommand(`npx vercel link --scope nginxdevs-projects --project ${project.name} --yes`);
            runCommand(`npx vercel --prod --yes`);
        } catch (e) {
            console.error(`Failed to deploy ${project.name}`);
            process.exit(1);
        }
    }

    console.log('\n---------------------------------');
    console.log('All deployments complete!');
    console.log('---------------------------------');
}

deploy();
