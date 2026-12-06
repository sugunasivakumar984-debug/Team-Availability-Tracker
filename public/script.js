
// Get HTML elements
const userList = document.getElementById("userList");

const totalCount = document.getElementById("totalCount");
const availableCount = document.getElementById("availableCount");
const unavailableCount = document.getElementById("unavailableCount");

// Store users
let users = [];

// Fetch users from backend
async function loadUsers() {
    try {
        const response = await fetch("/api/users");

        if (!response.ok) {
            throw new Error("Unable to fetch users");
        }

        users = await response.json();

        console.log("Users loaded:", users);

        displayUsers();
        updateCounts();

    } catch (error) {
        console.error("Error loading users:", error);
        userList.textContent = "Unable to load team members. Please check the server.";
    }
}

// Display users
function displayUsers() {
    userList.innerHTML = "";

    users.forEach(user => {

        const isAvailable = Boolean(user.is_available);

        // User card
        const card = document.createElement("div");
        card.className = "user-card";

        // User information
        const info = document.createElement("div");
        info.className = "user-info";

        const name = document.createElement("h3");
        name.textContent = user.name;

        const email = document.createElement("p");
        email.textContent = user.email;

        info.appendChild(name);
        info.appendChild(email);

        // Status section
        const status = document.createElement("div");
        status.className = "status";

        const statusText = document.createElement("span");

        statusText.className = isAvailable
            ? "status-text online"
            : "status-text offline";

        statusText.textContent = isAvailable
            ? "Available"
            : "Unavailable";

        // Toggle button
        const label = document.createElement("label");
        label.className = "toggle";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = isAvailable;

        const slider = document.createElement("span");
        slider.className = "slider";

        // Toggle event
        checkbox.addEventListener("change", async function () {
            await updateAvailability(
                user.id,
                checkbox,
                statusText
            );
        });

        label.appendChild(checkbox);
        label.appendChild(slider);

        status.appendChild(statusText);
        status.appendChild(label);

        card.appendChild(info);
        card.appendChild(status);

        userList.appendChild(card);
    });
}

// Update availability in database
async function updateAvailability(id, checkbox, statusText) {

    const newStatus = checkbox.checked;
    const previousStatus = !newStatus;

    checkbox.disabled = true;

    try {
        const response = await fetch(`/api/users/${id}`, {
            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                is_available: newStatus
            })
        });

        if (!response.ok) {
            throw new Error("Failed to update availability");
        }

        // Update local user data
        const user = users.find(item => item.id === id);

        if (user) {
            user.is_available = newStatus;
        }

        // Update status text
        statusText.textContent = newStatus
            ? "Available"
            : "Unavailable";

        statusText.className = newStatus
            ? "status-text online"
            : "status-text offline";

        // Update dashboard counts
        updateCounts();

        console.log("Availability updated successfully");

    } catch (error) {

        console.error("Update error:", error);

        checkbox.checked = previousStatus;

        alert("Unable to update availability. Please try again.");

    } finally {
        checkbox.disabled = false;
    }
}

// Update dashboard statistics
function updateCounts() {

    const total = users.length;

    const available = users.filter(user =>
        Boolean(user.is_available)
    ).length;

    const unavailable = total - available;

    totalCount.textContent = total;

    availableCount.textContent = available;

    unavailableCount.textContent = unavailable;
}

// Load users when page opens
document.addEventListener("DOMContentLoaded", loadUsers);