const API = "http://localhost:4005";

let currentUserId = null;

async function loadUsers() {
    let res = await fetch(API + "/users");
    let users = await res.json();

    let list = document.querySelector("#usersList");
    let count = document.querySelector("#usersCount");

    count.innerText = users.length;

    list.innerHTML = users.map(u => `
                <div class="user-item" data-id="${u.id}">
                    <div class="d-flex flex-column">
                        <div class="fw-bold">${u.name}</div>
                        <div class="small-muted">${u.email}</div>
                    </div>
    </div>
    `).join("");
}

document.querySelector("#btn").onclick = async () => {
    let name = document.querySelector("#userName").value;
    let email = document.querySelector("#userEmail").value;

    if (!name || !email) {
        return alert("Fill name & email")
    }

    await fetch(API + "/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email })
    });

    document.querySelector("#userName").value = "";
    document.querySelector("#userEmail").value = "";

    loadUsers();
};
document.querySelector("#btnDeleteUser").onclick = async () => {
    if (!currentUserId) return;

    await fetch(API + "/user/" + currentUserId, { method: "DELETE" });

    document.querySelector("#userDetails").classList.add("d-none");
    document.querySelector("#emptyState").classList.remove("d-none");

    loadUsers();
};

document.querySelector("#usersList").onclick = (e) => {
    let item = e.target.closest(".user-item");
    if (!item) return;

    document.querySelectorAll(".user-item").forEach(el => el.classList.remove("active"));
    item.classList.add("active");

    let id = item.dataset.id;
    openUser(id);
}

async function openUser(id) {
    currentUserId = id;

    document.querySelector("#userDetails").classList.remove("d-none");
    document.querySelector("#emptyState").classList.add("d-none");

    let res = await fetch(API + "/users");
    let users = await res.json();

    let user = users.find(u => u.id == id);

    document.querySelector("#detailName").innerText = user.name;
    document.querySelector("#detailEmail").innerText = user.email;

    loadOrders();
}

async function loadOrders() {
    let res = await fetch(API + "/debts/" + currentUserId);
    let debts = await res.json();

    let tbody = document.querySelector("#ordersTbody");
    let empty = document.querySelector("#ordersEmpty");
    let total = document.querySelector("#totalSum");

    if (debts.length === 0) {
        empty.classList.remove("d-none");
    } else {
        empty.classList.add("d-none");
    }

    let sum = 0;

    tbody.innerHTML = debts.map(d => {
        sum += Number(d.price);
        return `
        <tr>
            <td>${d.name}</td>
            <td>${d.price} ֏</td>
            <td class="text-end">
                <button class="btn btn-danger-soft btn-sm deleteOrderBtn" data-id="${d.id}">Delete</button>
            </td>
        </tr>
        `;
    }).join("");

    total.innerText = sum;
}

document.querySelector("#orderSubmit").onclick = async () => {
    let name = document.querySelector("#orderName").value;
    let price = document.querySelector("#orderPrice").value;

    if (!name || !price) return alert("Fill order name & price");

    await fetch(API + "/debt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: currentUserId, name, price })
    });

    document.querySelector("#orderName").value = "";
    document.querySelector("#orderPrice").value = "";

    loadOrders();
};
document.querySelector("#ordersTbody").onclick = (e) => {
    if (e.target.classList.contains("deleteOrderBtn")) {
        let id = e.target.dataset.id;
        deleteOrder(id);
    }
};

async function deleteOrder(id) {
    await fetch(API + "/debt/" + id, {
        method: "DELETE"
    })
    loadOrders()
}


loadUsers();