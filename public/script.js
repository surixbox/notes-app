let noteForm = document.getElementById("note-form");
let titleInput = document.getElementById("title");
let contentInput = document.getElementById("content");
let notesContainer = document.getElementById("notes-container");
let notesCount = document.getElementById("notes-count");
let emptyMessage = document.getElementById("empty-message");

function loadNotes() {
    fetch("/api/notes")
        .then((response) => {
            return response.json();
        })
        .then((data) => {

            notesCount.textContent = data.length;
            notesContainer.innerHTML = "";

            if (data.length === 0) {
                emptyMessage.hidden = false;
            } else {
                emptyMessage.hidden = true;

                data.forEach((note) => {
const template = `
    <div class="note-card">
        <h3 class="note-title">${note.title}</h3>
        <p class="note-content">${note.content}</p>
        <button class="delete-btn" data-id="${note._id}">Delete</button>
    </div>
`;
                    notesContainer.innerHTML += template;
                });
                
            }
        });

}

loadNotes();


noteForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const noteData = {
        title: titleInput.value,
        content: contentInput.value
    };

    fetch("/api/notes", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(noteData)
    })
        .then((response) => {
            return response.json();
        })
        .then((data) => {
            console.log(data);

            noteForm.reset();
            loadNotes();
        });
});


notesContainer.addEventListener("click", (event) => {

    if (event.target.classList.contains("delete-btn")) {

        const noteId = event.target.dataset.id;

        fetch(`/api/notes?id=${noteId}`, {
            method: "DELETE"
        })
        .then((response) => {
            return response.json();
        })
        .then((data) => {
            console.log(data);
            loadNotes();
        });

    }

});