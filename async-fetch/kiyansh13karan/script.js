const form = document.getElementById("search-form");
const usernameInput = document.getElementById("username-input");
const searchBtn = document.getElementById("search-btn");
const loadingState = document.getElementById("loading-state");
const errorState = document.getElementById("error-state");
const errorTitle = document.getElementById("error-title");
const errorMessage = document.getElementById("error-message");
const profileCard = document.getElementById("profile-card");

const avatarImg = document.getElementById("avatar");
const displayName = document.getElementById("display-name");
const handleEl = document.getElementById("handle");
const joinedEl = document.getElementById("joined");
const bioEl = document.getElementById("bio");
const reposCount = document.getElementById("repos-count");
const followersCount = document.getElementById("followers-count");
const followingCount = document.getElementById("following-count");
const locationEl = document.getElementById("location");
const profileLink = document.getElementById("profile-link");

let activeController = null;

function isSafeHttpsUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function formatDate(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "";
  return `Joined ${date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  })}`;
}

function setLoading(isLoading) {
  loadingState.hidden = !isLoading;
  searchBtn.disabled = isLoading;
  searchBtn.textContent = isLoading ? "Searching..." : "Search";
  if (isLoading) {
    errorState.hidden = true;
    profileCard.hidden = true;
  }
}

function showError(title, message) {
  errorTitle.textContent = title;
  errorMessage.textContent = message;
  errorState.hidden = false;
  profileCard.hidden = true;
}

function renderProfile(user) {
  const safeAvatar = isSafeHttpsUrl(user.avatar_url) ? user.avatar_url : "";
  const safeProfileUrl = isSafeHttpsUrl(user.html_url) ? user.html_url : "#";

  avatarImg.src = safeAvatar;
  avatarImg.alt = `${user.login}'s GitHub avatar`;

  displayName.textContent = user.name || user.login;
  handleEl.textContent = `@${user.login}`;
  joinedEl.textContent = formatDate(user.created_at);

  if (user.bio && user.bio.trim()) {
    bioEl.textContent = user.bio;
    bioEl.classList.remove("is-empty");
  } else {
    bioEl.textContent = "This developer has not added a bio yet.";
    bioEl.classList.add("is-empty");
  }

  reposCount.textContent = String(user.public_repos ?? 0);
  followersCount.textContent = String(user.followers ?? 0);
  followingCount.textContent = String(user.following ?? 0);
  locationEl.textContent = user.location ? `Location: ${user.location}` : "Location not specified";

  profileLink.href = safeProfileUrl;

  errorState.hidden = true;
  profileCard.hidden = false;
}

async function fetchGitHubProfile(username) {
  if (activeController) {
    activeController.abort();
  }
  activeController = new AbortController();

  setLoading(true);

  try {
    const endpoint = `https://api.github.com/users/${encodeURIComponent(username)}`;
    const response = await fetch(endpoint, {
      headers: { Accept: "application/vnd.github+json" },
      signal: activeController.signal,
    });

    if (!response.ok) {
      if (response.status === 404) {
        showError("User Not Found (404)", `No GitHub account matched "${username}".`);
      } else if (response.status === 403 || response.status === 429) {
        showError(
          "Rate Limit Reached",
          "GitHub API rate limit exceeded. Please wait a bit and try again."
        );
      } else {
        showError(
          `Request Failed (${response.status})`,
          "GitHub returned an unexpected response. Please try again."
        );
      }
      return;
    }

    const data = await response.json();
    renderProfile(data);
  } catch (error) {
    if (error.name === "AbortError") return;
    showError(
      "Network Error",
      "Could not reach api.github.com. Check your internet connection and retry."
    );
  } finally {
    setLoading(false);
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = usernameInput.value.trim();

  if (!username) {
    showError("Empty Username", "Please enter a GitHub username to search.");
    usernameInput.focus();
    return;
  }

  fetchGitHubProfile(username);
});
