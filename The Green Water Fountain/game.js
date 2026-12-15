let story = null;
const flags = new Set();
async function loadStory() {
    const response = await fetch("story.json");
    story = await response.json();
    showScene(story.start);
}
function pickDestination(goto) {
    if (Array.isArray(goto)){
        return goto[Math.floor(Math.random() * goto.length)]
    }
    return goto;
}
function meetsRequirement(req){
    if (req.startsWith("!")){
        return !flags.has(req.slice(1))
    }
    return flags.has(req)
}
function showScene(id) {
    const scene = story.scenes[id];
    if (!scene) {
        document.getElementById("text").textContent = "Error: Missing scene, id = '${id}'";
        return
    }
    document.getElementById("text").textContent = scene.text;
    const choicesDiv = document.getElementById("choices");
    choicesDiv.innerHTML = "";
    for (const choice of scene.choices) {
        if (choice.requires && !meetsRequirement(choice.requires)) continue;
        const button = document.createElement("button");
        button.textContent = choice.label;
        button.onclick = () => {
            if (choice.set) flags.add(choice.set);
            showScene(pickDestination(choice.goto));
        };
        choicesDiv.appendChild(button);
    }
}
loadStory();
