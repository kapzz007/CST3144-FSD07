
const app = Vue.createApp({
    data() {
        return {
            sitename: "LearnHub - After School Club",

            lessons: [
                { id: 1, topic: "Mathematics", location: "Hendon", price: 20, space: 5, icon: "fa-calculator" },
                { id: 2, topic: "Computer Science", location: "Colindale", price: 30, space: 5, icon: "fa-laptop-code" },
                { id: 3, topic: "Science", location: "Wembley", price: 25, space: 5, icon: "fa-flask" },
                { id: 4, topic: "English", location: "Finchley", price: 15, space: 5, icon: "fa-book" },
                { id: 5, topic: "Music", location: "Harrow", price: 35, space: 5, icon: "fa-music" },
                { id: 6, topic: "Art", location: "Edgware", price: 18, space: 5, icon: "fa-palette" },
                { id: 7, topic: "Football", location: "Wembley", price: 25, space: 5, icon: "fa-futbol" },
                { id: 8, topic: "Photography", location: "Camden", price: 40, space: 5, icon: "fa-camera" },
                { id: 9, topic: "Robotics", location: "Hendon", price: 45, space: 5, icon: "fa-robot" },
                { id: 10, topic: "Dance", location: "Barnet", price: 22, space: 5, icon: "fa-person" }
            ]
        };
    }
});

app.mount("#app");
