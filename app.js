
const app = Vue.createApp({
    data() {
        return {
            sitename: "LearnHub - After School Club",

            lesson: {
                subject: "Mathematics",
                location: "Hendon",
                price: 20,
                space: 5
            }
        };
    }
});

app.mount("#app");
