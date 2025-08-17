// Wait for DOM to be fully loaded
document.addEventListener("DOMContentLoaded", function() {
    // Initialize all features
    initClock();
    initFormValidation();
    initFadeEffects();
    initModalHandlers();
    initAdminFunctionality();
    highlightActiveLink();
    initLogoModal();
    initImageZoom();
    
    // Check if we're on the homepage
    const postsContainer = document.getElementById("posts-container");
    if (postsContainer) {
        // Comment out loadPosts to prevent it from running
        // loadPosts();
        console.log("Keeping static posts, not loading dynamic posts");
    }
    
    // Check if updates container exists and initialize if it does
    if (document.getElementById("updates")) {
        initPostUpdates();
    }
    
    // Handle post form submission
    const postForm = document.getElementById("post-form");
    if (postForm) {
        postForm.addEventListener("submit", function(event) {
            event.preventDefault();
            
            // Get form data
            const title = document.getElementById("post-title").value;
            const content = document.getElementById("post-content").value;
            
            // Validate form data
            if (!title || !content) {
                alert("Please fill in all required fields");
                return;
            }
            
            // Check if we're editing or creating a new post
            const postId = document.getElementById("post-id") ? 
                          document.getElementById("post-id").value : null;
                          
            if (postId) {
                // Update existing post
                updatePost(postId, title, content);
            } else {
                // Save new post
                savePost(title, content);
            }
        });
    }
    
    // Check URL parameters for edit mode
    checkForEditMode();
});




function checkForEditMode() {
    const urlParams = new URLSearchParams(window.location.search);
    const editId = urlParams.get('edit');
    
    if (editId && document.getElementById("post-form")) {
        // Load post data for editing
        const posts = JSON.parse(localStorage.getItem("blog-posts")) || [];
        const postToEdit = posts.find(post => post.id == editId);
        
        if (postToEdit) {
            // Populate form with post data
            document.getElementById("post-title").value = postToEdit.title;
            document.getElementById("post-content").value = postToEdit.content;
            
            // Create image preview container that will hold both current and chosen images
            let imagePreviewContainer = document.getElementById("image-preview-container");
            if (!imagePreviewContainer) {
                imagePreviewContainer = document.createElement("div");
                imagePreviewContainer.id = "image-preview-container";
                imagePreviewContainer.style.display = "flex";
                imagePreviewContainer.style.justifyContent = "space-between";
                imagePreviewContainer.style.marginTop = "15px";
                
                const imageInput = document.getElementById("post-image");
                if (imageInput) {
                    imageInput.parentNode.insertBefore(imagePreviewContainer, imageInput.nextSibling);
                }
            }
            
            // Create the structure for the preview container
            imagePreviewContainer.innerHTML = `
                <div id="current-image" style="flex: 1; margin-right: 10px;">
                    <p><strong>Current Image:</strong></p>
                    ${postToEdit.image ? 
                      `<img src="${postToEdit.image}" alt="Current post image" style="max-width: 200px;">
                       <p><small>Upload a new image to replace this one, or leave empty to keep it.</small></p>` : 
                      '<p>No image currently set for this post.</p>'}
                </div>
                <div id="chosen-image" style="flex: 1; margin-left: 10px;">
                    <p><strong>Chosen Image:</strong></p>
                    <p id="no-chosen-image">No new image selected yet.</p>
                    <div id="chosen-image-preview"></div>
                </div>
            `;
            
            // Add event listener to the image input to show preview of chosen image
            const imageInput = document.getElementById("post-image");
            if (imageInput) {
                imageInput.addEventListener("change", function() {
                    const chosenImagePreview = document.getElementById("chosen-image-preview");
                    const noChosenImage = document.getElementById("no-chosen-image");
                    
                    if (this.files && this.files[0]) {
                        const reader = new FileReader();
                        reader.onload = function(e) {
                            noChosenImage.style.display = "none";
                            chosenImagePreview.innerHTML = `
                                <img src="${e.target.result}" alt="Chosen image" style="max-width: 200px;">
                                <p><small>This image will replace the current one.</small></p>
                            `;
                        };
                        reader.readAsDataURL(this.files[0]);
                    } else {
                        noChosenImage.style.display = "block";
                        chosenImagePreview.innerHTML = "";
                    }
                });
            }
            
            // Create hidden field for post ID if it doesn't exist
            let postIdField = document.getElementById("post-id");
            if (!postIdField) {
                postIdField = document.createElement("input");
                postIdField.type = "hidden";
                postIdField.id = "post-id";
                document.getElementById("post-form").appendChild(postIdField);
            }
            postIdField.value = editId;
            
            // Change submit button text
            const submitButton = document.querySelector("#post-form button[type='submit']");
            if (submitButton) {
                submitButton.textContent = "Update Post";
            }
        }
    }
}





// Real-Time Clock in Header
function initClock() {
    const clock = document.getElementById("clock");
    if (clock) {
        updateClock();
        setInterval(updateClock, 1000);
    }
}

function updateClock() {
    const clock = document.getElementById("clock");
    const now = new Date();
    clock.textContent = now.toLocaleTimeString();
}




// Posts Management
function initPostUpdates() {
    // Add event listener for the add post button if it exists
    const addPostBtn = document.getElementById("add-post-btn");
    if (addPostBtn) {
        addPostBtn.addEventListener("click", addPost);
    }
    
    // Don't load posts - we want to keep the static ones
    // if (document.getElementById("posts-container")) {
    //     loadPosts();
    // }
}




function addPost() {
    // Get confirmation before adding the post
    if (!confirm("Are you sure you want to publish this post?")) {
        return; // Exit if user cancels
    }
    
    const newPost = document.createElement("div");
    newPost.className = "post";
    newPost.innerHTML = `
        <h3>${document.getElementById("post-title").value}</h3>
        <p>${document.getElementById("post-content").value}</p>
        <p class="post-date">Posted on: ${new Date().toLocaleDateString()} -Admin </p>
    `;
    
    // Add the new post to the posts container or updates section
    const container = document.getElementById("posts-container") || document.getElementById("updates");
    container.appendChild(newPost);
    
    // Store the post in local storage
    savePost(document.getElementById("post-title").value, document.getElementById("post-content").value);
    
    // Reset form if it exists
    const form = document.getElementById("post-form");
    if (form) {
        form.reset();
        // Remove alert from here to avoid double alerts
        // The alert will be handled in savePost
    }
}




function savePost(title, content) {
    // Get existing posts from local storage or initialize empty array
    const posts = JSON.parse(localStorage.getItem("blog-posts")) || [];
    
    // Get image if available
    let imageData = null;
    const imageInput = document.getElementById("post-image");
    if (imageInput && imageInput.files.length > 0) {
        const reader = new FileReader();
        reader.onload = function(event) {
            // Add new post with image
            const imageData = event.target.result;
            posts.push({
                id: Date.now(),
                title: title,
                content: content,
                image: imageData,
                date: new Date().toLocaleDateString()
            });
            
            // Save back to local storage
            localStorage.setItem("blog-posts", JSON.stringify(posts));
            
            // Redirect to dashboard
            alert("Post published successfully!");
            window.location.href = "dashboard.html";
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        // Add new post without image
        posts.push({
            id: Date.now(),
            title: title,
            content: content,
            image: null,
            date: new Date().toLocaleDateString()
        });
        
        // Save back to local storage
        localStorage.setItem("blog-posts", JSON.stringify(posts));
        
        // Success message (added alert here)
        alert("Post published successfully!");
        
        // Optional: Redirect to dashboard
        // Uncomment the line below if you want to redirect after posting without an image:
        // window.location.href = "dashboard.html";
    }
}




// New function to update existing posts
function updatePost(postId, title, content) {
    // Get confirmation before updating
    if (!confirm("Are you sure you want to update this post?")) {
        return; // Exit if user cancels
    }
    
    // Get posts from local storage
    const posts = JSON.parse(localStorage.getItem("blog-posts")) || [];
    
    // Find the post index to update
    const postIndex = posts.findIndex(post => post.id == postId);
    
    if (postIndex === -1) {
        alert("Post not found!");
        return;
    }
    
    // Handle image if available
    const imageInput = document.getElementById("post-image");
    if (imageInput && imageInput.files.length > 0) {
        const reader = new FileReader();
        reader.onload = function(event) {
            // Update the post with new data including image
            posts[postIndex].title = title;
            posts[postIndex].content = content;
            posts[postIndex].image = event.target.result;
            // Don't update date for edits
            
            // Save back to local storage
            localStorage.setItem("blog-posts", JSON.stringify(posts));
            
            // Redirect to dashboard
            alert("Post updated successfully!");
            window.location.href = "dashboard.html";
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        // Update the post with new data but keep existing image
        posts[postIndex].title = title;
        posts[postIndex].content = content;
        // Explicitly keep the existing image (this is already in your code)
        // Don't update date for edits
        
        // Save back to local storage
        localStorage.setItem("blog-posts", JSON.stringify(posts));
        
        // Success message
        alert("Post updated successfully!");
        
        // Redirect to dashboard
        window.location.href = "dashboard.html";
    }
}




// Function to add like heart icon to posts when loading them
function loadPosts() {
    const postsContainer = document.getElementById("posts-container");
    if (!postsContainer) return;
    
    // Check if there are already static posts in the HTML
    const existingPosts = postsContainer.querySelectorAll('.post');
    
    if (existingPosts.length > 0) {
        // There are static posts already in the HTML, do not change them
        console.log("Found existing static posts, keeping them in place");
        return; // Exit the function entirely to preserve static content
    }
    
    // Get posts from local storage
    const posts = JSON.parse(localStorage.getItem("blog-posts")) || [];
    
    // Only reach this point if there are no static posts
    if (posts.length === 0) {
        // Display default message if no posts
        postsContainer.innerHTML = "<p>No posts yet. Check back soon!</p>";
    } else {
        // Clear container and add all posts
        postsContainer.innerHTML = "";
        
        // Sort posts by date (newest first)
        posts.sort((a, b) => new Date(b.date) - new Date(a.date));
        
        posts.forEach(post => {
            const postElement = document.createElement("div");
            postElement.className = "post";
            
            // Get likes count or set to 0 if it doesn't exist yet
            const likeCount = post.likes || 0;
            
            // Build the post HTML
            let postHTML = `
                <h3>${post.title}</h3>
                <div class="post-content">${post.content}</div>
                <p class="post-date">Posted on: ${post.date} -Admin </p>
                <div class="post-interactions">
                    <span class="heart-icon-wrapper">
                        <span class="heart-icon ${post.liked ? 'liked' : ''}" data-id="${post.id}">
                            ${post.liked ? '❤️' : '🤍'}
                        </span>
                    </span>
                    <span class="like-count">${likeCount}</span>
                </div>
            `;
            
            // Add image if available
            if (post.image) {
                postHTML = `
                    <div class="post-image">
                        <img src="${post.image}" alt="${post.title}">
                    </div>
                    ${postHTML}
                `;
            }
            
            postElement.innerHTML = postHTML;
            postsContainer.appendChild(postElement);
        });
    }
    
    // Add event listeners to heart icons
    document.querySelectorAll(".heart-icon").forEach(icon => {
        icon.addEventListener("click", function() {
            const postId = this.getAttribute("data-id");
            toggleLike(postId, this);
        });
    });
}




// Function to toggle the like status and update the count
function toggleLike(postId, iconElement) {
    // Get posts from local storage
    const posts = JSON.parse(localStorage.getItem("blog-posts")) || [];
    
    // Find the post index
    const postIndex = posts.findIndex(post => post.id == postId);
    
    if (postIndex === -1) {
        console.error("Post not found!");
        return;
    }
    
    // Initialize likes property if it doesn't exist
    if (typeof posts[postIndex].likes === 'undefined') {
        posts[postIndex].likes = 0;
    }
    
    // Toggle liked status
    posts[postIndex].liked = !posts[postIndex].liked;
    
    // Update like count
    if (posts[postIndex].liked) {
        posts[postIndex].likes++;
        iconElement.classList.add("liked");
        iconElement.textContent = '❤️';
    } else {
        posts[postIndex].likes = Math.max(0, posts[postIndex].likes - 1);
        iconElement.classList.remove("liked");
        iconElement.textContent = '🤍';
    }
    
    // Update the like count in the UI
    const likeCountElement = iconElement.parentElement.nextElementSibling;
    if (likeCountElement && likeCountElement.classList.contains('like-count')) {
        likeCountElement.textContent = posts[postIndex].likes;
    }
    
    // Add a quick animation effect
    iconElement.classList.add("liked-animation");
    setTimeout(() => {
        iconElement.classList.remove("liked-animation");
    }, 300);
    
    // Save back to local storage
    localStorage.setItem("blog-posts", JSON.stringify(posts));
}




// Form Validation
function initFormValidation() {
    const form = document.getElementById("login-form") || document.getElementById("post-form");
    if (form) {
        form.addEventListener("submit", function(event) {
            event.preventDefault();
            validateForm(event.target);
        });
        
        // Add input listeners for real-time validation if it's a login form
        const emailInput = document.getElementById("email");
        const passwordInput = document.getElementById("password");
        
        if (emailInput) {
            emailInput.addEventListener("input", function() {
                validateEmail(emailInput.value);
            });
        }
        
        if (passwordInput) {
            passwordInput.addEventListener("input", function() {
                validatePassword(passwordInput.value);
            });
        }
    }
}




function validateForm(form) {
    // Determine which form is being submitted
    if (form.id === "login-form") {
        const username = document.getElementById("username").value;
        const password = document.getElementById("password").value;
        
        // Default admin credentials
        if (username === "admin" && password === "admin123") {
            // Successful login - clear any previous logout flag
            sessionStorage.removeItem("loggedOut");
            // Set logged in flag
            sessionStorage.setItem("loggedIn", "true");
            alert("Login successful!");
            window.location.href = "dashboard.html";
        } else {
            alert("Invalid credentials. Please try again.");
        }
    } else if (form.id === "post-form") {
        // Handle post submission - now handled by the form's own submit event listener
        // This prevents double submission
    }
}




function validateEmail(email) {
    const emailMsg = document.getElementById("emailMessage");
    if (!emailMsg) return;
    
    if (!email.includes("@") || !email.includes(".")) {
        emailMsg.textContent = "Invalid email format!";
        emailMsg.style.color = "red";
        return false;
    } else {
        emailMsg.textContent = "✔ Valid email!";
        emailMsg.style.color = "green";
        return true;
    }
}



function validatePassword(password) {
    const passMsg = document.getElementById("passMessage");
    if (!passMsg) return;
    
    if (password.length < 6) {
        passMsg.textContent = "⚠ Password too weak!";
        passMsg.style.color = "red";
        return false;
    } else {
        passMsg.textContent = "✔ Strong password!";
        passMsg.style.color = "green";
        return true;
    }
}



// Animation Effects
function initFadeEffects() {
    const sections = document.querySelectorAll("section");
    sections.forEach((section) => {
        section.style.opacity = "0";
        section.style.transition = "opacity 0.5s ease-in-out";
    });
    
    // Initial check for visible sections
    checkVisibleSections();
    
    // Add scroll listener
    window.addEventListener("scroll", checkVisibleSections);
}


function checkVisibleSections() {
    const sections = document.querySelectorAll("section");
    sections.forEach((section) => {
        const position = section.getBoundingClientRect().top;
        const windowHeight = window.innerHeight;
        if (position < windowHeight - 100) {
            section.style.opacity = "1";
        }
    });
}




// Modal Functionality
function initModalHandlers() {
    const openModalBtn = document.getElementById("open-modal-btn");
    const closeModalBtn = document.getElementById("close-modal-btn");
    
    if (openModalBtn) {
        openModalBtn.addEventListener("click", openModal);
    }
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener("click", closeModal);
    }
}



function openModal() {
    const modal = document.getElementById("modal");
    if (modal) {
        modal.style.display = "block";
    }
}

function closeModal() {
    const modal = document.getElementById("modal");
    if (modal) {
        modal.style.display = "none";
    }
}




// Admin Functionality
function initAdminFunctionality() {
    // Initialize logout button
    const logoutBtn = document.getElementById("logout");
    if (logoutBtn) {
        logoutBtn.addEventListener("click", function() {
            if (confirm("Are you sure you want to logout?")) {
                // Set a flag in sessionStorage to indicate logged out state
                sessionStorage.setItem("loggedOut", "true");
                window.location.href = "index.html";
            }
        });
    }
    
    // Check login status when admin page loads
    checkLoginStatus();
    
    // Load posts in the admin dashboard
    const postList = document.getElementById("post-list");
    if (postList) {
        loadAdminPosts();
    }
}



// Function to check if user is logged out
function checkLoginStatus() {
    // Check if we're on an admin page that should be protected
    const isAdminPage = window.location.pathname.includes("dashboard") || 
                        window.location.pathname.includes("create-post") ||
                        document.getElementById("post-list"); // Another way to detect admin pages
    
    if (isAdminPage) {
        // If logged out flag is set, redirect to login page
        if (sessionStorage.getItem("loggedOut") === "true") {
            window.location.replace("../HTML_Files/index.html");
            return;
        }
    }
}




// Add this to your initAdminFunctionality function to show like counts in admin panel
function loadAdminPosts() {
    const postList = document.getElementById("post-list");
    if (!postList) return;
    
    // Get posts from local storage
    const posts = JSON.parse(localStorage.getItem("blog-posts")) || [];
    
    if (posts.length === 0) {
        postList.innerHTML = "<li>No posts created yet.</li>";
    } else {
        postList.innerHTML = "";
        posts.forEach(post => {
            const listItem = document.createElement("li");
            listItem.className = "admin-post-item";
            
            // Get likes count or set to 0 if it doesn't exist yet
            const likeCount = post.likes || 0;
            
            listItem.innerHTML = `
                <div class="post-info">
                    <h3>${post.title}</h3>
                    <p>Posted on: ${post.date} -Admin </p>
                    <p>Likes: ${likeCount} ${post.likes > 0 ? '❤️' : ''}</p>
                </div>
                <div class="post-actions">
                    <button class="edit-btn" data-id="${post.id}">Edit</button>
                    <button class="delete-btn" data-id="${post.id}">Delete</button>
                </div>
            `;
            postList.appendChild(listItem);
        });
        
        // Add event listeners to edit and delete buttons
        document.querySelectorAll(".delete-btn").forEach(btn => {
            btn.addEventListener("click", function() {
                deletePost(this.getAttribute("data-id"));
            });
        });
        
        document.querySelectorAll(".edit-btn").forEach(btn => {
            btn.addEventListener("click", function() {
                const postId = this.getAttribute("data-id");
                window.location.href = `create-post.html?edit=${postId}`;
            });
        });
    }
}



function deletePost(postId) {
    if (confirm("Are you sure you want to delete this post?")) {
        // Get posts from local storage
        const posts = JSON.parse(localStorage.getItem("blog-posts")) || [];
        
        // Filter out the post to delete
        const updatedPosts = posts.filter(post => post.id != postId);
        
        // Save back to local storage
        localStorage.setItem("blog-posts", JSON.stringify(updatedPosts));
        
        // Reload the posts
        loadAdminPosts();
        
        // Add success alert after deletion
        alert("Post deleted successfully!");
    }
}



// Confirmation Functions
function confirmSubmission() {
    const userResponse = confirm("Are you sure you want to submit?");
    if (userResponse) {
        alert("✔ Form submitted successfully!");
        return true;
    } else {
        alert("❌ Submission canceled.");
        return false;
    }
}

function highlightActiveLink() {
    const navLinks = document.querySelectorAll('.nav-link');
    const currentPath = window.location.pathname.split('/').pop(); // Get the current page name

    navLinks.forEach(link => {
        const linkPath = link.getAttribute('href');
        if (linkPath === currentPath) {
            link.classList.add('active'); // Add active class to the current link
        } else {
            link.classList.remove('active'); // Remove active class from other links
        }
    });
}

// Logo modal functionality
function initLogoModal() {
    const logoWrapper = document.querySelector('.logo-wrapper');
    const imageModal = document.getElementById('imageModal');
    const zoomedImage = document.getElementById('zoomedImage');

    if (logoWrapper && imageModal && zoomedImage) {
        // Open modal when clicking on logo
        logoWrapper.addEventListener('click', () => {
            const headerLogo = document.getElementById('headerLogo');
            if (headerLogo) {
                zoomedImage.src = headerLogo.src;
                imageModal.classList.add('show');
            }
        });
    }
}

// Add this new function
function initImageZoom() {
    const imageModal = document.getElementById('imageModal');
    const zoomedImage = document.getElementById('zoomedImage');
    
    // Add click handlers to all post images
    document.querySelectorAll('.post-image img').forEach(img => {
        img.addEventListener('click', function() {
            zoomedImage.src = this.src;
            imageModal.classList.add('show');
        });
    });
    
    // Close modal when clicking anywhere
    imageModal.addEventListener('click', function() {
        this.classList.remove('show');
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && imageModal.classList.contains('show')) {
            imageModal.classList.remove('show');
        }
    });
}
