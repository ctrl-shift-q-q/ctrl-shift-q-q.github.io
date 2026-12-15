let story = null;
const flags = new Set();
let inventory = new Set();
let money = 0;
async function loadStory() {
    const response = await fetch("story.json");
    story = await response.json();
    money = story.startingMoney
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
        return !flags.has(req.slice(1));
    }
    return flags.has(req);
}
function showScene(id) {
    const scene = story.scenes[id];
    if (!scene) {
        document.getElementById("text").textContent = "Error: Missing scene, id = '${id}'";
        return
    }
    //set all the scene stuff
    document.getElementById("text").textContent = scene.text;
    inventoryDiv = document.getElementById("inventory")
    inventoryDiv.innerHTML = "";
    for (const item of inventory) {
        const li = document.createElement("li");
        inventoryDiv.appendChild(li);
    }
    document.getElementById("money").textContent = "money: $" + money;
    const choicesDiv = document.getElementById("choices");
    choicesDiv.innerHTML = "";
    if (scene.ending) return;
    for (const choice of scene.choices) {
        if (choice.requires && !meetsRequirement(choice.requires)) continue;
        if (choice.needs && money < choice.needs) continue;
        const button = document.createElement("button");
        button.textContent = choice.label;
        if (choice.pay && money < choice.pay) {
            button.disabled = true;
            button.textContent += " (not enough money)";}
        button.onclick = () => {
            if (choice.set) flags.add(choice.set);
            if (choice.set && choice.set.includes("item_")) inventory.add(choice.set);
            if (choice.lose) flags.delete(choice.lose);
            if (choice.needs) money -= choice.pay;
            if (choice.gain) money += choice.gain
            showScene(pickDestination(choice.goto));
        };
        choicesDiv.appendChild(button);
    }
}
loadStory();
