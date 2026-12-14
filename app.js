const API = "https://m01054305-learnhub-backend.onrender.com";

const app = Vue.createApp({
    data() {
        return {
            sitename: "LearnHub - After School Club",
            lessons: [],
            loadingLessons: true,
            lessonError: "",
            cart: [],
            sortBy: "topic",
            sortOrder: "ascending",
            
            showCart: false,
            searchQuery: "",
            teachers: [],
            selectedTeacher: "",
            matchingIDs: null,
            searchRequest: 0,

            name: "",
            phone: "",
            submitting: false,
            checkoutLocked: false
        };
    },

    
        created() {
            this.loadTeachers();

        this.loadLessons();
    },

    computed: {
        sortedLessons() {
            return this.lessons.filter(lesson => this.matchingIDs === null || this.matchingIDs.includes(lesson.id)).sort((a, b) => {
                const first = a[this.sortBy];
                const second = b[this.sortBy];

                const result = typeof first === "string"
                    ? first.localeCompare(second)
                    : first - second;

                return this.sortOrder === "ascending"
                    ? result : -result;
            });
        },

        totalPrice() {
            return this.cart.reduce(
                (total, lesson) => total + lesson.price, 0
            );
        },

        validCheckout() {
            return /^[A-Za-z]+$/.test(this.name)
                && /^[0-9]+$/.test(this.phone)
                && this.cart.length > 0
                && !this.submitting
                && !this.checkoutLocked;
        }
    },

    
    methods: {

        async loadTeachers() {
            try {
                const response = await fetch(API + "/teachers");

                if (!response.ok) throw new Error("Teacher loading failed");

                this.teachers = await response.json();
            } catch (error) {
                console.error(error);
            }
        },

        async applyFilters() {
            const request = ++this.searchRequest;

            try {
                const url = API + "/search?q=" +
                    encodeURIComponent(this.searchQuery) +
                    "&teacher=" +
                    encodeURIComponent(this.selectedTeacher);

                const response = await fetch(url);

                if (!response.ok) throw new Error("Search failed");

                const results = await response.json();

                if (request === this.searchRequest) {
                    this.matchingIDs = results.map(lesson => lesson.id);
                }
            } catch (error) {
                alert(error.message);
            }
        },

        resetFilters() {
            this.searchRequest++;
            this.searchQuery = "";
            this.selectedTeacher = "";
            this.matchingIDs = null;
        },

        async loadLessons() {
            this.loadingLessons = true;
            this.lessonError = "";
            try {
                const response = await fetch(API + "/lessons");

                if (!response.ok) {
                    throw new Error("Could not load lessons");
                }

                this.lessons = await response.json();
            } catch (error) {
                this.lessonError = error.message;
            } finally {
                this.loadingLessons = false;
            }
        },

        toggleCart() {
            if (!this.submitting) {
                this.showCart = !this.showCart;
            }
        },

        addToCart(lesson) {
            if (this.submitting || this.checkoutLocked) return;

            if (lesson.space > 0) {
                this.cart.push(lesson);
                lesson.space--;
            }
        },

        removeFromCart(index) {
            if (this.submitting || this.checkoutLocked) return;

            this.cart[index].space++;
            this.cart.splice(index, 1);

            if (this.cart.length === 0) {
                this.showCart = false;
            }
        },

        async checkout() {
            if (!this.validCheckout) return;

            this.submitting = true;
            let orderAttempted = false;

            try {
                const order = {
                    name: this.name,
                    phone: this.phone,
                    lessonIDs: this.cart.map(lesson => lesson.id),
                    space: this.cart.length
                };

                const quantities = {};

                for (const lesson of this.cart) {
                    quantities[lesson.id] =
                        (quantities[lesson.id] || 0) + 1;
                }

                const latestResponse = await fetch(API + "/lessons");

                if (!latestResponse.ok) {
                    throw new Error("Unable to check availability");
                }

                const latestLessons = await latestResponse.json();
                const updates = [];

                for (const id in quantities) {
                    const lesson = latestLessons.find(
                        item => item.id === Number(id)
                    );

                    if (!lesson || lesson.space < quantities[id]) {
                        throw new Error("Not enough spaces");
                    }

                    updates.push({
                        id: Number(id),
                        space: lesson.space - quantities[id]
                    });
                }

                orderAttempted = true;

                const response = await fetch(API + "/orders", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(order)
                });

                if (!response.ok) {
                    throw new Error("Order failed");
                }

                for (const lesson of updates) {
                    const result = await fetch(
                        API + "/lessons/" + lesson.id,
                        {
                            method: "PUT",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                space: lesson.space
                            })
                        }
                    );

                    if (!result.ok) {
                        throw new Error("Space update failed");
                    }
                }

                this.cart = [];
                this.name = "";
                this.phone = "";
                this.showCart = false;

                alert("Order submitted successfully!");

                this.resetFilters();
                await this.loadLessons();

            } catch (error) {
                if (orderAttempted) {
                    this.checkoutLocked = true;
                    alert("Check MongoDB before retrying your order.");
                } else {
                    alert(error.message);
                }
            } finally {
                this.submitting = false;
            }
        }
    }
});

app.mount("#app");