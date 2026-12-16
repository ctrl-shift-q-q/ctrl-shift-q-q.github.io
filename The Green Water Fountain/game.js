let story = null;
const flags = new Set();
let inventory = new Set();
let money = 0;
let item_data = null
async function loadStory() {
    const response = await fetch("story.json");
    story = await response.json();
    const response2 = await fetch("items.json");
    item_data = await response2.json();
    money = story.startMoney;
    showScene(story.start);
}
function pickDestination(goto) {
    if (Array.isArray(goto)){
        return goto[Math.floor(Math.random() * goto.length)]
    }
    return goto;
}
function meetsRequirement(req){
    let req2 = req
    if (req.startsWith("!")){
        req2 = !flags.has(req.slice(1));
    }
    if (req.startsWith("#")){
        const tag = req2.slice(1);
        return [...inventory].some(id => id in item_data && tag in items[id].tags)
    }
    return flags.has(req2);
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
        li.innerHTML = item_data[item].name
        inventoryDiv.appendChild(li);
    }
    document.getElementById("money").textContent = "money: $" + money;
    const choicesDiv = document.getElementById("choices");
    choicesDiv.innerHTML = "";
    if (scene.ending) return;
    for (const choice of scene.choices) {
        if (choice.requires && !meetsRequirement(choice.requires)) continue;
        if (choice.lose && !meetsRequirement(choice.lose)) continue;
        if (choice.needs && money < choice.needs) continue;
        const button = document.createElement("button");
        button.textContent = choice.label;
        if (choice.pay && money < choice.pay) {
            button.disabled = true;
            button.textContent += " (not enough money)";}
        button.onclick = () => {
            if (choice.set) flags.add(choice.set);
            if (choice.set && choice.set.includes("item_")) inventory.add(choice.set);
            if (choice.lose) {
                if (!choice.lose.startsWith("#")) {
                    if (choice.lose.includes("item_")) inventory.delete(choice.lose)
                    flags.delete(choice.lose);  
                }
                else flags.delete(Object.keys(item_data).filter(id => choice.lose in items_data[id].tags))
            }
            if (choice.pay) money -= choice.pay;
            if (choice.gain) money += choice.gain
            showScene(pickDestination(choice.goto));
        };
        choicesDiv.appendChild(button);
    }
}
loadStory();
