const socket = io()

let username = "Inspetor"
let selectedFile = null

// ---------- FILE PREVIEW ----------

document.getElementById("fileInput").addEventListener("change",function(){

const file = this.files[0]

if(!file) return

selectedFile = file

const preview = document.getElementById("preview")

preview.innerHTML=""

if(file.type.startsWith("image")){

const img = document.createElement("img")

img.src = URL.createObjectURL(file)

preview.appendChild(img)

}else{

preview.innerHTML = "📎 " + file.name

}

})

// ---------- SEND MESSAGE ----------

function sendMessage(){

const input = document.getElementById("messageInput")
const message = input.value.trim()

if(!message && !selectedFile) return

if(selectedFile){

const reader = new FileReader()

reader.onload = function(){

const bytes = Array.from(new Uint8Array(reader.result))

socket.emit("send_message",{

user:username,
message:message,
file:{
name:selectedFile.name,
data:bytes
}

})

}

reader.readAsArrayBuffer(selectedFile)

}else{

socket.emit("send_message",{

user:username,
message:message

})

}

input.value=""
document.getElementById("preview").innerHTML=""
selectedFile=null

}

// ---------- ENTER ----------

document.getElementById("messageInput").addEventListener("keypress",function(e){

if(e.key==="Enter"){
sendMessage()
}

})

// ---------- RECEIVE ----------

socket.on("receive_message",function(data){
addMessage(data)
})

socket.on("load_messages",function(msgs){
msgs.forEach(addMessage)
})

// ---------- ADD MESSAGE ----------

function addMessage(data){

const container = document.getElementById("messages")

const div = document.createElement("div")

div.className = "message " + (data.user===username?"my":"other")

let content = `<div class="userName">${data.user}</div>
<div class="text">${data.message}</div>`

if(data.file){

if(data.file.match(/\.(jpg|png|jpeg|gif|webp)/i)){

content += `<img src="/uploads/${data.file}" class="chatImage">`

}else{

content += `<div><a href="/uploads/${data.file}" target="_blank">📎 Abrir arquivo</a></div>`

}

}

content+=`<div class="time">${data.time}</div>`

div.innerHTML=content

container.appendChild(div)

container.scrollTop=container.scrollHeight

}

// ---------- LOCATION ----------

function sendLocation(){

if(!navigator.geolocation){
alert("Geolocalização não suportada")
return
}

navigator.geolocation.getCurrentPosition(pos=>{

const lat = pos.coords.latitude
const lon = pos.coords.longitude

const link = `https://maps.google.com/?q=${lat},${lon}`

socket.emit("send_message",{

user:username,
message:`📍 Local da ocorrência ambiental\n${link}`

})

})

}

// ---------- CAMERA ----------

function startCamera(){

navigator.mediaDevices.getUserMedia({video:true})
.then(stream=>{

const video = document.getElementById("camera")

video.srcObject=stream

video.style.display="block"

})

}

// ---------- REPORT ----------

function sendReport(){

const text = document.getElementById("reportText").value.trim()

if(!text) return

socket.emit("send_message",{

user:"Relatório Ambiental",
message:"🚨 RELATÓRIO: "+text

})

document.getElementById("reportText").value=""

}