/**
 * Password Generator Application Logic
 * 
 * This file handles all the interactivity for our password generator.
 * It listens for user clicks, reads the settings, and builds the random password.
 */

// ==============================================================================
// 1. SELECT DOM ELEMENTS
// ==============================================================================
// We grab all the elements from the HTML we need to interact with
const resultElement = document.getElementById('result');
const lengthSlider = document.getElementById('length');
const lengthValueDisplay = document.getElementById('length-val');
const uppercaseCheckbox = document.getElementById('uppercase');
const lowercaseCheckbox = document.getElementById('lowercase');
const numbersCheckbox = document.getElementById('numbers');
const symbolsCheckbox = document.getElementById('symbols');
const generateButton = document.getElementById('generate');
const copyButton = document.getElementById('clipboard');
const strengthText = document.getElementById('strength-text');
const strengthBar = document.getElementById('strength-bar');

// ==============================================================================
// 2. DEFINE CHARACTER SETS
// ==============================================================================
// These strings contain all the possible characters our password can use
const CHAR_SETS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+~`|}{[]:;?><,./-='
};

// ==============================================================================
// 3. EVENT LISTENERS
// ==============================================================================

// Update the displayed length number whenever the slider moves
lengthSlider.addEventListener('input', (event) => {
    // event.target.value gives us the current position of the slider
    lengthValueDisplay.innerText = event.target.value;
});

// Run the generation process when the big "Generate Password" button is clicked
generateButton.addEventListener('click', () => {
    generateAndDisplayPassword();
});

// Main wrapper function so we can call it on button click AND on page load
function generateAndDisplayPassword() {
    // Gather all the current settings from the UI
    const length = parseInt(lengthSlider.value);
    const useUppercase = uppercaseCheckbox.checked;
    const useLowercase = lowercaseCheckbox.checked;
    const useNumbers = numbersCheckbox.checked;
    const useSymbols = symbolsCheckbox.checked;

    // Validation: Ensure at least one character type is selected
    if (!useUppercase && !useLowercase && !useNumbers && !useSymbols) {
        showToastNotification("Warning: Select at least one character type!", true);
        return; // Stop execution
    }

    // Call our core function to create the password
    const newPassword = generatePassword(
        length, 
        useUppercase, 
        useLowercase, 
        useNumbers, 
        useSymbols
    );

    // Display the newly generated password in the input field
    if (newPassword) {
        // Remove animation class and trigger reflow so the animation restarts every time
        resultElement.classList.remove('generated');
        void resultElement.offsetWidth; // Magic browser trick to restart animation
        
        resultElement.value = newPassword;
        // Add a CSS class to trigger the fade-in scale animation
        resultElement.classList.add('generated');
        
        // Calculate and update the strength meter
        updateStrengthIndicator(newPassword);
    }
}

// Handle the "Copy to Clipboard" button click
copyButton.addEventListener('click', () => {
    const currentPassword = resultElement.value;
    
    // If field is empty or just placeholder, show alert
    if (!currentPassword || currentPassword === 'P4$5W0rD!' || currentPassword === 'Select at least one option!') {
        alert("Please generate a password first before copying.");
        return;
    }

    // Use the modern Web Clipboard API to copy the text
    navigator.clipboard.writeText(currentPassword).then(() => {
        // Show our custom popup alert
        showToastNotification('Copied!');
    });
});

// ==============================================================================
// 4. CORE FUNCTIONS
// ==============================================================================

/**
 * Generates a random password based on the provided settings
 * 
 * @param {number} length - How long the password should be
 * @param {boolean} upper - Include uppercase letters?
 * @param {boolean} lower - Include lowercase letters?
 * @param {boolean} num - Include numbers?
 * @param {boolean} sym - Include symbols?
 * @returns {string} The final generated password
 */
function generatePassword(length, upper, lower, num, sym) {
    let finalPassword = '';
    let allowedCharacters = '';

    // Step 1: Build a pool of all allowed characters based on checked boxes
    if (upper) allowedCharacters += CHAR_SETS.uppercase;
    if (lower) allowedCharacters += CHAR_SETS.lowercase;
    if (num) allowedCharacters += CHAR_SETS.numbers;
    if (sym) allowedCharacters += CHAR_SETS.symbols;

    // Step 2: Handle edge case where user unchecks all boxes
    if (allowedCharacters.length === 0) {
        return ''; // Return an empty string if no character sets are selected
    }

    // Step 3: Loop through the desired length to build the password
    for (let i = 0; i < length; i++) {
        // Pick a random number between 0 and the length of our allowed characters string
        const randomIndex = Math.floor(Math.random() * allowedCharacters.length);
        
        // Grab the character at that random position and add it to our final password
        finalPassword += allowedCharacters[randomIndex];
    }

    // Step 4: Return the finished password
    return finalPassword;
}

/**
 * Calculates password strength and updates the UI indicator
 * 
 * @param {string} password - The generated password string
 */
function updateStrengthIndicator(password) {
    // 1. Reset all classes before calculating new strength
    strengthText.className = '';
    strengthBar.className = 'strength-bar';

    // 2. Handle empty password case
    if (!password) {
        strengthText.innerText = 'None';
        return;
    }

    let strengthScore = 0;

    // 3. Add points based on length
    if (password.length >= 8) strengthScore += 1;
    if (password.length >= 12) strengthScore += 1;

    // 4. Add points based on character variety (using basic Regular Expressions)
    if (/[A-Z]/.test(password)) strengthScore += 1; // Has uppercase letters
    if (/[a-z]/.test(password)) strengthScore += 1; // Has lowercase letters
    if (/[0-9]/.test(password)) strengthScore += 1; // Has numbers
    if (/[^A-Za-z0-9]/.test(password)) strengthScore += 1; // Has special symbols

    // 5. Determine final label and apply CSS classes based on score
    if (strengthScore <= 2) {
        // Weak: Red colors
        strengthText.innerText = 'Weak';
        strengthText.classList.add('txt-weak');
        strengthBar.classList.add('bg-weak');
    } else if (strengthScore >= 3 && strengthScore <= 4) {
        // Medium: Yellow colors
        strengthText.innerText = 'Medium';
        strengthText.classList.add('txt-medium');
        strengthBar.classList.add('bg-medium');
    } else {
        // Strong: Green colors
        strengthText.innerText = 'Strong';
        strengthText.classList.add('txt-strong');
        strengthBar.classList.add('bg-strong');
    }
}

/**
 * Creates and displays a temporary notification bubble (Toast)
 * 
 * @param {string} message - The text to display in the notification
 * @param {boolean} isError - Whether to style this toast as an error (red)
 */
function showToastNotification(message, isError = false) {
    // First, check if there's already a toast on screen and remove it if so
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    // Create a new empty <div> element
    const toast = document.createElement('div');
    
    // Add our CSS classes and message text
    toast.classList.add('toast');
    if (isError) {
        toast.classList.add('toast-error'); // Add red styling if it's a warning
    }
    
    toast.innerText = message;
    toast.setAttribute('role', 'alert'); // Accessibility for screen readers
    
    // Append the div to the end of the body in the HTML document
    document.body.appendChild(toast);
    
    // Use a tiny timeout to allow the browser to render the element before animating
    setTimeout(() => {
        toast.classList.add('show'); // Triggers CSS slide-up animation
    }, 10);
    
    // Set a timer to remove the toast after 3 seconds (3000 milliseconds)
    setTimeout(() => {
        toast.classList.remove('show'); // Triggers CSS slide-down animation
        
        // Wait 300ms for the animation to finish before deleting the element completely
        setTimeout(() => toast.remove(), 300); 
    }, 3000);
}

// ==============================================================================
// 5. INITIALIZATION
// ==============================================================================

// Generate a password immediately when the page loads so it's not empty
window.addEventListener('DOMContentLoaded', () => {
    generateAndDisplayPassword();
});
