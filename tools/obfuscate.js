const fs = require('fs');
const path = require('path');
const glob = require('glob');

const distDir = path.join(__dirname, '../dist/secure-app/browser');
const srcDir = path.join(__dirname, '../src');
const mapFile = path.join(__dirname, '../obfuscation-map.json');

// Generate random alphanumeric string
function generateRandomName() {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const length = 5;
    let name = '';
    for (let i = 0; i < length; i++) {
        name += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return 'x' + name; // constant prefix to ensure valid class name
}

function obfuscate() {
    if (!fs.existsSync(distDir)) {
        console.error(`Dist directory ${distDir} not found. Run build first.`);
        process.exit(1);
    }

    console.log('Starting class obfuscation...');

    // 1. Build Map from SOURCE SCSS files
    // This is much safer than scanning distilled JS/CSS which might contain properties matching class names
    const scssFiles = glob.sync('**/*.scss', { cwd: srcDir, absolute: true });

    // Also scan HTML files for classes used in template literals or class attributes if not in SCSS?
    // Generally classes are in SCSS. If a class is ONLY in HTML and not SCSS, obfuscation usually skips it anyway 
    // because it isn't in the stylesheet.

    const classMap = {};
    const classRegex = /\.([a-zA-Z0-9-_]+)(?=[^a-zA-Z0-9-_]|\s|\{)/g;

    scssFiles.forEach(file => {
        const content = fs.readFileSync(file, 'utf8');
        let match;
        while ((match = classRegex.exec(content)) !== null) {
            const className = match[1];
            // Skip matches that look like mixins usage if not careful, but \. matches class.
            // Ignore very short names or common mixins if any? 
            if (!classMap[className] && className.length > 2) {
                let newName;
                do {
                    newName = generateRandomName();
                } while (Object.values(classMap).includes(newName));
                classMap[className] = newName;
            }
        }
    });

    console.log(`Found ${Object.keys(classMap).length} classes to obfuscate from source.`);
    fs.writeFileSync(mapFile, JSON.stringify(classMap, null, 2));

    // 2. Replace in Dist Files (CSS, HTML, JS)
    const files = glob.sync('**/*.{css,html,js}', { cwd: distDir, absolute: true });
    let replacementCount = 0;

    files.forEach(file => {
        let content = fs.readFileSync(file, 'utf8');
        let original = content;

        // Sort keys by length desc to avoid partial replacements
        const roundedKeys = Object.keys(classMap).sort((a, b) => b.length - a.length);

        roundedKeys.forEach(key => {
            const val = classMap[key];

            // 1. CSS Replacement (e.g. .tweet-card)
            // Matches dot followed by key, NOT followed by word char (end of selector)
            // Safety: inside JS strings, this matches ".tweet-card" which is what we want.
            content = content.replace(new RegExp(`\\.${key}(?![a-zA-Z0-9-_])`, 'g'), `.${val}`);

            // 2. HTML/Attribute Replacement (e.g. class="tweet-card")
            // Matches the key surrounded by quotes or spaces.
            // Safety: This avoids replacing 'size' inside 'resize'.
            // It matches: " tweet-card ", "tweet-card", 'tweet-card'
            content = content.replace(new RegExp(`(["'\\s])${key}(["'\\s])`, 'g'), `$1${val}$2`);
        });

        if (content !== original) {
            fs.writeFileSync(file, content);
            replacementCount++;
        }
    });

    console.log(`Obfuscation complete. Modified ${replacementCount} files.`);
}

obfuscate();
