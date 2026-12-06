// Replace with your WhatsApp number (94 + number without leading 0)
const MY_WHATSAPP_NUMBER = "94715700312";

// Auto-select product when clicking "Inquire / Buy" button on a card
function selectProduct(productName) {
    const selectBox = document.getElementById("serviceType");
    selectBox.value = productName;
    document.getElementById("order").scrollIntoView({ behavior: "smooth" });
}

// Handle Form Submission & Open WhatsApp
document.getElementById("orderForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("clientName").value.trim();
    const phone = document.getElementById("clientPhone").value.trim();
    const service = document.getElementById("serviceType").value;
    const message = document.getElementById("clientMessage").value.trim();

    let whatsappText = `*New Inquiry - TecPro Software Home*%0A%0A`;
    whatsappText += `*Name/Shop:* ${encodeURIComponent(name)}%0A`;
    whatsappText += `*Phone:* ${encodeURIComponent(phone)}%0A`;
    whatsappText += `*Interested In:* ${encodeURIComponent(service)}%0A`;
    
    if (message) {
        whatsappText += `*Details:* ${encodeURIComponent(message)}%0A`;
    }

    const whatsappURL = `https://wa.me/${MY_WHATSAPP_NUMBER}?text=${whatsappText}`;
    window.open(whatsappURL, "_blank");
});