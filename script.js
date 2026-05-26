document.addEventListener('DOMContentLoaded', function() {
    // Theme handling
    const themeToggle = document.getElementById('themeToggle');
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');
    
    // Check for saved theme preference or use system preference
    const currentTheme = localStorage.getItem('theme');
    if (currentTheme) {
        document.documentElement.classList.toggle('dark-mode', currentTheme === 'dark');
        updateThemeIcon(currentTheme === 'dark');
    } else if (prefersDarkScheme.matches) {
        document.documentElement.classList.add('dark-mode');
        updateThemeIcon(true);
    }
    
    // Theme toggle click handler
    if (themeToggle) {
        themeToggle.addEventListener('click', function() {
            const isDarkMode = document.documentElement.classList.toggle('dark-mode');
            localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
            updateThemeIcon(isDarkMode);
        });
    }
    
    function updateThemeIcon(isDarkMode) {
        const svg = themeToggle.querySelector('svg');
        if (isDarkMode) {
            svg.innerHTML = '<path d="M12 3a1 1 0 0 0-1 1v1a1 1 0 0 1-2 0V4a1 1 0 0 1-1-1h-1a1 1 0 0 0-1 1H6a1 1 0 0 0-1 1h1a1 1 0 0 1 0 2H4a1 1 0 0 0-1 1v1a1 1 0 0 1-2 0v-1a1 1 0 0 1-1-1h-1a1 1 0 0 0-1 1V9a1 1 0 0 0 1-1h1a1 1 0 0 1 0-2h-1a1 1 0 0 0 1-1h1a1 1 0 0 1 1 1v1a1 1 0 0 1 2 0v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1z"/>';
        } else {
            svg.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';
        }
    }

    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    document.querySelectorAll('section').forEach(section => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(30px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                window.scrollTo({
                    top: target.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    const profilePhoto = document.querySelector('.profile-photo');

    if (profilePhoto) {
        profilePhoto.style.opacity = '0';
        profilePhoto.style.transform = 'scale(0.8)';
        setTimeout(() => {
            profilePhoto.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
            profilePhoto.style.opacity = '1';
            profilePhoto.style.transform = 'scale(1)';
        }, 300);
    }

    const fileUpload = document.getElementById('file-upload');
    const fileNameDisplay = document.getElementById('file-name');

    if (fileUpload && fileNameDisplay) {
        fileUpload.addEventListener('change', function() {
            if (fileUpload.files && fileUpload.files.length > 0) {
                fileNameDisplay.textContent = `Selected file: ${fileUpload.files[0].name}`;
                // Get the computed primary color from CSS variables
                const rootStyles = getComputedStyle(document.documentElement);
                const primaryColor = rootStyles.getPropertyValue('--primary-color').trim();
                fileNameDisplay.style.color = primaryColor;
                fileNameDisplay.style.fontWeight = 'bold';
            } else {
                fileNameDisplay.textContent = 'No file chosen';
                fileNameDisplay.style.color = '';
                fileNameDisplay.style.fontWeight = '';
            }
        });
    }

    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('.submit-btn');
            const originalBtnText = submitBtn.textContent;
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const message = document.getElementById('message').value;
            const file = fileUpload && fileUpload.files ? fileUpload.files[0] : null;

            const formData = new FormData(contactForm);

            fetch('https://formspree.io/f/mgvapjdd', {
                method: 'POST',
                body: formData,
                headers: {
                    'Accept': 'application/json'
                }
            })
            .then(response => {
                if (response.ok) {
                    showToast('Message sent successfully!');
                    contactForm.reset();
                    if (fileNameDisplay) {
                        fileNameDisplay.textContent = 'No file chosen';
                        fileNameDisplay.style.color = '';
                        fileNameDisplay.style.fontWeight = '';
                    }
                } else {
                    throw new Error('Formspree submission failed');
                }
            })
            .catch(error => {
                let attachmentNotice = '';
                if (file) {
                    attachmentNotice = `\n\n[ACTION REQUIRED: Please manually attach your file: "${file.name}" in this email window]`;
                    alert(`Your email client is opening now!\n\n⚠️ IMPORTANT: Due to browser security, files cannot be automatically attached. Please remember to manually attach your file: "${file.name}" in your mail program.`);
                }
                
                const subject = encodeURIComponent(`Message from Portfolio - ${name}`);
                const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}${attachmentNotice}\n\nMessage:\n${message}`);
                
                window.location.href = `mailto:getanehadamufentie@gmail.com?subject=${subject}&body=${body}`;
                showToast('Opening default email client...');
            })
            .finally(() => {
                submitBtn.textContent = originalBtnText;
                submitBtn.disabled = false;
            });
        });
    }

    const emailLink = document.getElementById('emailLink');
    if (emailLink) {
        emailLink.addEventListener('click', function(e) {
            e.preventDefault();
            const contactSection = document.getElementById('contact');
            if (contactSection) {
                window.scrollTo({
                    top: contactSection.offsetTop - 80,
                    behavior: 'smooth'
                });
                // Focus on the name field after a short delay
                setTimeout(() => {
                    const nameInput = document.getElementById('name');
                    if (nameInput) {
                        nameInput.focus();
                    }
                }, 500);
            }
        });
    }

    const headerEmailLink = document.getElementById('headerEmailLink');
    if (headerEmailLink) {
        headerEmailLink.addEventListener('click', function(e) {
            e.preventDefault();
            const contactSection = document.getElementById('contact');
            if (contactSection) {
                window.scrollTo({
                    top: contactSection.offsetTop - 80,
                    behavior: 'smooth'
                });
                // Focus on the name field after a short delay
                setTimeout(() => {
                    const nameInput = document.getElementById('name');
                    if (nameInput) {
                        nameInput.focus();
                    }
                }, 500);
            }
        });
    }

    function showToast(message) {
        const existingToast = document.querySelector('.toast');
        if (existingToast) {
            existingToast.remove();
        }

        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('show');
        }, 50);

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 4000);
    }
});