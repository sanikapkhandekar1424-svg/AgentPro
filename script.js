
/* =====================================================
   AgentPro - LIC Agent Management Portal
   Corrected JavaScript for the uploaded index.html
   Storage: Browser LocalStorage
===================================================== */

document.addEventListener("DOMContentLoaded", function () {

    // ---------- Helper functions ----------

    const $ = id => document.getElementById(id);

    const value = id => $(id) ? $(id).value.trim() : "";

    const money = amount =>
        "₹" + Number(amount || 0).toLocaleString("en-IN");

    const createId = prefix =>
        prefix + Date.now() + Math.floor(Math.random() * 1000);

    const escapeHTML = text =>
        String(text ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);

    function loadData(key) {
        try {
            const data = JSON.parse(localStorage.getItem(key));
            return Array.isArray(data) ? data : [];
        } catch {
            return [];
        }
    }

    function saveData(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    }

    function saveAll() {
        saveData("agentpro_clients", clients);
        saveData("agentpro_policies", policies);
        saveData("agentpro_premiums", premiums);
        saveData("agentpro_commissions", commissions);
        saveData("agentpro_renewals", renewals);
        saveData("agentpro_claims", claims);
        saveData("agentpro_leads", leads);
    }

    function message(text) {
        alert(text);
    }

    function showForm(formId) {
        const form = $(formId);
        if (form) {
            form.hidden = false;
            form.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }

    function hideForm(formId) {
        const form = $(formId);
        if (form) form.hidden = true;
    }

    // ---------- Application data ----------

    let clients = loadData("agentpro_clients");
    let policies = loadData("agentpro_policies");
    let premiums = loadData("agentpro_premiums");
    let commissions = loadData("agentpro_commissions");
    let renewals = loadData("agentpro_renewals");
    let claims = loadData("agentpro_claims");
    let leads = loadData("agentpro_leads");

    let editingClientId = null;
    let editingPolicyId = null;

    // ---------- Login ----------

    $("loginForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const email = value("loginEmail");
        const password = value("loginPassword");

        if (!email || !password) {
            message("Please enter your email and password.");
            return;
        }

        localStorage.setItem("agentpro_loggedIn", "true");
        localStorage.setItem("agentpro_email", email);
        localStorage.setItem("agentpro_role", value("loginRole"));

        openApplication();
    });

    function openApplication() {
        $("loginScreen").hidden = true;
        $("appContainer").hidden = false;

        $("loggedInName").textContent =
            localStorage.getItem("agentpro_email") || "Agent";

        $("loggedInRole").textContent =
            localStorage.getItem("agentpro_role") || "Agent";

        renderAll();
        showPage("dashboard");
    }

    $("logoutBtn").addEventListener("click", function () {
        localStorage.removeItem("agentpro_loggedIn");
        localStorage.removeItem("agentpro_email");
        localStorage.removeItem("agentpro_role");

        $("appContainer").hidden = true;
        $("loginScreen").hidden = false;
        $("loginForm").reset();
    });

    // ---------- Navigation ----------

    function showPage(pageName) {
        document.querySelectorAll(".page-section").forEach(section => {
            section.classList.remove("active");
            section.hidden = true;
        });

        const page = $(pageName);

        if (page) {
            page.hidden = false;
            page.classList.add("active");
        }

        document.querySelectorAll(".nav-link").forEach(link => {
            link.classList.toggle(
                "active",
                link.dataset.page === pageName
            );
        });

        const title = $("pageTitle");
        if (title) {
            title.textContent =
                pageName.charAt(0).toUpperCase() + pageName.slice(1);
        }

        if (window.innerWidth <= 768) {
            $("sidebar").classList.remove("show");
        }

        if (pageName === "dashboard") renderDashboard();
        if (pageName === "reports") renderReports();
    }

    document.querySelectorAll(".nav-link").forEach(link => {
        link.addEventListener("click", function (event) {
            event.preventDefault();
            showPage(this.dataset.page);
        });
    });

    $("menuToggle").addEventListener("click", function () {
        $("sidebar").classList.toggle("show");
    });

    // ---------- Table helper ----------
    // IMPORTANT: The supplied HTML IDs are tbody IDs.

    function fillTable(tableId, rows, emptyMessage) {
        const tbody = $(tableId);
        if (!tbody) return;

        tbody.innerHTML = rows.length
            ? rows.join("")
            : `<tr><td colspan="10">${emptyMessage}</td></tr>`;
    }

    // ---------- CLIENT MANAGEMENT ----------

    $("addClientBtn").addEventListener("click", function () {
        resetClientForm();
        showForm("clientFormCard");
        $("clientName").focus();
    });

    $("clientForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const client = {
            id: editingClientId || createId("CL"),
            name: value("clientName"),
            email: value("clientEmail"),
            phone: value("clientPhone"),
            address: value("clientAddress"),
            nominee: value("clientNominee"),
            relation: value("nomineeRelation"),
            medicalHistory: value("medicalHistory")
        };

        if (!client.name || !client.email || !client.phone || !client.address) {
            message("Please complete all required client fields.");
            return;
        }

        if (editingClientId) {
            clients = clients.map(item =>
                item.id === editingClientId ? client : item
            );
            message("Client updated successfully.");
        } else {
            clients.push(client);
            message("Client added successfully.");
        }

        saveAll();
        resetClientForm();
        renderAll();
    });

    function resetClientForm() {
        $("clientForm").reset();
        $("clientId").value = "";
        editingClientId = null;
        $("clientFormTitle").textContent = "Add New Client";
        hideForm("clientFormCard");
    }

    $("cancelClientBtn").addEventListener("click", resetClientForm);

    function renderClients() {
        const search = value("clientSearch").toLowerCase();

        const filtered = clients.filter(client =>
            [client.name, client.email, client.phone, client.nominee]
                .some(item => String(item || "").toLowerCase().includes(search))
        );

        fillTable("clientsTable", filtered.map(client => `
            <tr>
                <td>${escapeHTML(client.id)}</td>
                <td>${escapeHTML(client.name)}</td>
                <td>${escapeHTML(client.phone)}</td>
                <td>${escapeHTML(client.email)}</td>
                <td>${escapeHTML(client.nominee)}</td>
                <td>
                    <button class="edit-btn" data-action="edit-client"
                        data-id="${escapeHTML(client.id)}">Edit</button>
                    <button class="delete-btn" data-action="delete-client"
                        data-id="${escapeHTML(client.id)}">Delete</button>
                </td>
            </tr>
        `), "No clients available.");
    }

    $("clientSearch").addEventListener("input", renderClients);

    function editClient(id) {
        const client = clients.find(item => item.id === id);
        if (!client) return;

        editingClientId = id;

        $("clientId").value = id;
        $("clientName").value = client.name;
        $("clientEmail").value = client.email;
        $("clientPhone").value = client.phone;
        $("clientAddress").value = client.address;
        $("clientNominee").value = client.nominee;
        $("nomineeRelation").value = client.relation;
        $("medicalHistory").value = client.medicalHistory;

        $("clientFormTitle").textContent = "Update Client";
        showPage("clients");
        showForm("clientFormCard");
    }

    // ---------- POLICY MANAGEMENT ----------

    $("addPolicyBtn").addEventListener("click", function () {
        resetPolicyForm();
        updateClientDropdown();
        showForm("policyFormCard");
    });

    function updateClientDropdown() {
        const select = $("policyClient");
        const selected = select.value;

        select.innerHTML = '<option value="">Select Client</option>';

        clients.forEach(client => {
            const option = document.createElement("option");
            option.value = client.id;
            option.textContent = client.name;
            select.appendChild(option);
        });

        select.value = selected;
    }

    $("policyForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const policy = {
            id: editingPolicyId || createId("PL"),
            clientId: value("policyClient"),
            type: value("policyType"),
            premium: Number(value("policyPremium")),
            term: Number(value("policyTerm")),
            sumAssured: Number(value("sumAssured")),
            startDate: value("policyStart"),
            endDate: value("policyEnd"),
            status: value("policyStatus")
        };

        if (!policy.clientId || !policy.type || !policy.premium ||
            !policy.term || !policy.sumAssured ||
            !policy.startDate || !policy.endDate) {
            message("Please complete all required policy fields.");
            return;
        }

        if (editingPolicyId) {
            policies = policies.map(item =>
                item.id === editingPolicyId ? policy : item
            );
            message("Policy updated successfully.");
        } else {
            policy.policyNumber = "LIC-" + Date.now().toString().slice(-7);
            policies.push(policy);
            message("Policy created successfully.");
        }

        saveAll();
        resetPolicyForm();
        renderAll();
    });

    function resetPolicyForm() {
        $("policyForm").reset();
        $("policyId").value = "";
        editingPolicyId = null;
        $("policyFormTitle").textContent = "Create New Policy";
        hideForm("policyFormCard");
    }

    $("cancelPolicyBtn").addEventListener("click", resetPolicyForm);

    function renderPolicies() {
        const search = value("policySearch").toLowerCase();

        const filtered = policies.filter(policy => {
            const client = clients.find(c => c.id === policy.clientId);
            return [
                policy.policyNumber,
                policy.type,
                policy.status,
                client?.name
            ].some(item => String(item || "").toLowerCase().includes(search));
        });

        fillTable("policiesTable", filtered.map(policy => {
            const client = clients.find(c => c.id === policy.clientId);

            return `
                <tr>
                    <td>${escapeHTML(policy.policyNumber || policy.id)}</td>
                    <td>${escapeHTML(client?.name || "Unknown")}</td>
                    <td>${escapeHTML(policy.type)}</td>
                    <td>${money(policy.premium)}</td>
                    <td>${money(policy.sumAssured)}</td>
                    <td>${escapeHTML(policy.status)}</td>
                    <td>
                        <button class="edit-btn" data-action="edit-policy"
                            data-id="${escapeHTML(policy.id)}">Edit</button>
                        <button class="delete-btn" data-action="delete-policy"
                            data-id="${escapeHTML(policy.id)}">Delete</button>
                    </td>
                </tr>`;
        }), "No policies available.");

        updatePolicyDropdowns();
    }

    $("policySearch").addEventListener("input", renderPolicies);

    function updatePolicyDropdowns() {
        ["premiumPolicy", "renewalPolicy", "claimPolicy"].forEach(id => {
            const select = $(id);
            if (!select) return;

            const selected = select.value;
            select.innerHTML = '<option value="">Select Policy</option>';

            policies.forEach(policy => {
                const option = document.createElement("option");
                option.value = policy.id;
                option.textContent =
                    (policy.policyNumber || policy.id) + " - " + policy.type;
                select.appendChild(option);
            });

            select.value = selected;
        });
    }

    function editPolicy(id) {
        const policy = policies.find(item => item.id === id);
        if (!policy) return;

        editingPolicyId = id;
        updateClientDropdown();

        $("policyId").value = id;
        $("policyClient").value = policy.clientId;
        $("policyType").value = policy.type;
        $("policyPremium").value = policy.premium;
        $("policyTerm").value = policy.term;
        $("sumAssured").value = policy.sumAssured;
        $("policyStart").value = policy.startDate;
        $("policyEnd").value = policy.endDate;
        $("policyStatus").value = policy.status;

        $("policyFormTitle").textContent = "Update Policy";
        showPage("policies");
        showForm("policyFormCard");
    }

    // ---------- PREMIUM TRACKING ----------

    $("addPremiumBtn").addEventListener("click", function () {
        $("premiumForm").reset();
        updatePolicyDropdowns();
        showForm("premiumFormCard");
    });

    $("premiumForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const policy = policies.find(p => p.id === value("premiumPolicy"));
        const amount = Number(value("premiumAmount"));

        if (!policy || amount <= 0) {
            message("Select a policy and enter a valid amount.");
            return;
        }

        premiums.push({
            id: createId("PR"),
            policyId: policy.id,
            policyNumber: policy.policyNumber || policy.id,
            amount,
            paymentDate: value("paymentDate"),
            dueDate: value("premiumDueDate"),
            method: value("paymentMethod"),
            status: "Paid"
        });

        saveAll();
        $("premiumForm").reset();
        hideForm("premiumFormCard");
        renderAll();
        message("Premium payment recorded successfully.");
    });

    $("cancelPremiumBtn").addEventListener("click", function () {
        $("premiumForm").reset();
        hideForm("premiumFormCard");
    });

    function renderPremiums() {
        fillTable("premiumsTable", premiums.map(p => `
            <tr>
                <td>${escapeHTML(p.id)}</td>
                <td>${escapeHTML(p.policyNumber)}</td>
                <td>${money(p.amount)}</td>
                <td>${escapeHTML(p.paymentDate)}</td>
                <td>${escapeHTML(p.dueDate)}</td>
                <td>${escapeHTML(p.method)}</td>
                <td>${escapeHTML(p.status)}</td>
            </tr>
        `), "No payment records available.");
    }

    // ---------- COMMISSION CALCULATOR ----------

    $("calculateCommissionBtn").addEventListener("click", function () {
        const premium = Number(value("commissionPremium"));
        const rate = Number(value("commissionYear"));

        if (premium <= 0 || !rate) {
            message("Enter a valid premium amount.");
            return;
        }

        const amount = premium * rate / 100;

        $("commissionResult").textContent = money(amount);

        commissions.push({
            id: createId("CM"),
            policyNumber: "Manual calculation",
            rate,
            amount,
            date: new Date().toLocaleDateString("en-IN")
        });

        saveAll();
        renderCommissions();
        renderDashboard();
    });

    function renderCommissions() {
        fillTable("commissionTable", commissions.map(c => `
            <tr>
                <td>${escapeHTML(c.policyNumber || "Manual calculation")}</td>
                <td>${Number(c.rate)}%</td>
                <td>${money(c.amount)}</td>
                <td>${escapeHTML(c.date || "-")}</td>
            </tr>
        `), "No commission records available.");
    }

    // ---------- RENEWAL MANAGEMENT ----------

    $("addRenewalBtn").addEventListener("click", function () {
        $("renewalForm").reset();
        updatePolicyDropdowns();
        showForm("renewalFormCard");
    });

    $("renewalForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const policy = policies.find(p => p.id === value("renewalPolicy"));

        if (!policy) {
            message("Please select a policy.");
            return;
        }

        renewals.push({
            id: createId("RN"),
            policyId: policy.id,
            policyNumber: policy.policyNumber || policy.id,
            date: value("renewalDate"),
            amount: Number(value("renewalAmount")),
            status: value("renewalStatus")
        });

        saveAll();
        $("renewalForm").reset();
        hideForm("renewalFormCard");
        renderAll();
        message("Renewal added successfully.");
    });

    $("cancelRenewalBtn").addEventListener("click", function () {
        $("renewalForm").reset();
        hideForm("renewalFormCard");
    });

    function renderRenewals() {
        fillTable("renewalsTable", renewals.map(r => `
            <tr>
                <td>${escapeHTML(r.id)}</td>
                <td>${escapeHTML(r.policyNumber)}</td>
                <td>${escapeHTML(r.date)}</td>
                <td>${money(r.amount)}</td>
                <td>${escapeHTML(r.status)}</td>
                <td>
                    <button class="delete-btn" data-action="delete-renewal"
                        data-id="${escapeHTML(r.id)}">Delete</button>
                </td>
            </tr>
        `), "No renewals available.");
    }

    // ---------- CLAIMS MANAGEMENT ----------

    $("addClaimBtn").addEventListener("click", function () {
        $("claimForm").reset();
        updatePolicyDropdowns();
        showForm("claimFormCard");
    });

    $("claimForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const policy = policies.find(p => p.id === value("claimPolicy"));

        if (!policy) {
            message("Please select a policy.");
            return;
        }

        claims.push({
            id: createId("CLM"),
            policyId: policy.id,
            policyNumber: policy.policyNumber || policy.id,
            date: value("claimDate"),
            amount: Number(value("claimAmount")),
            description: value("claimDescription"),
            status: value("claimStatus")
        });

        saveAll();
        $("claimForm").reset();
        hideForm("claimFormCard");
        renderAll();
        message("Claim registered successfully.");
    });

    $("cancelClaimBtn").addEventListener("click", function () {
        $("claimForm").reset();
        hideForm("claimFormCard");
    });

    function renderClaims() {
        fillTable("claimsTable", claims.map(c => `
            <tr>
                <td>${escapeHTML(c.id)}</td>
                <td>${escapeHTML(c.policyNumber)}</td>
                <td>${escapeHTML(c.date)}</td>
                <td>${money(c.amount)}</td>
                <td>${escapeHTML(c.description)}</td>
                <td>${escapeHTML(c.status)}</td>
            </tr>
        `), "No claims available.");
    }

    // ---------- LEAD MANAGEMENT ----------

    $("addLeadBtn").addEventListener("click", function () {
        $("leadForm").reset();
        showForm("leadFormCard");
    });

    $("leadForm").addEventListener("submit", function (event) {
        event.preventDefault();

        leads.push({
            id: createId("LD"),
            name: value("leadName"),
            contact: value("leadContact"),
            interest: value("leadInterest"),
            followUpDate: value("followUpDate"),
            status: value("leadStatus")
        });

        saveAll();
        $("leadForm").reset();
        hideForm("leadFormCard");
        renderAll();
        message("Lead added successfully.");
    });

    $("cancelLeadBtn").addEventListener("click", function () {
        $("leadForm").reset();
        hideForm("leadFormCard");
    });

    function renderLeads() {
        fillTable("leadsTable", leads.map(lead => `
            <tr>
                <td>${escapeHTML(lead.id)}</td>
                <td>${escapeHTML(lead.name)}</td>
                <td>${escapeHTML(lead.contact)}</td>
                <td>${escapeHTML(lead.interest)}</td>
                <td>${escapeHTML(lead.followUpDate)}</td>
                <td>${escapeHTML(lead.status)}</td>
                <td>
                    <button class="delete-btn" data-action="delete-lead"
                        data-id="${escapeHTML(lead.id)}">Delete</button>
                </td>
            </tr>
        `), "No leads available.");
    }

    // ---------- Edit and Delete actions ----------

    document.addEventListener("click", function (event) {
        const button = event.target.closest("[data-action]");
        if (!button) return;

        const id = button.dataset.id;
        const action = button.dataset.action;

        if (action === "edit-client") {
            editClient(id);
            return;
        }

        if (action === "edit-policy") {
            editPolicy(id);
            return;
        }

        if (!confirm("Are you sure you want to delete this record?")) return;

        if (action === "delete-client") {
            clients = clients.filter(item => item.id !== id);
        }

        if (action === "delete-policy") {
            policies = policies.filter(item => item.id !== id);
        }

        if (action === "delete-renewal") {
            renewals = renewals.filter(item => item.id !== id);
        }

        if (action === "delete-lead") {
            leads = leads.filter(item => item.id !== id);
        }

        saveAll();
        renderAll();
        message("Record deleted successfully.");
    });

    // ---------- Dashboard ----------

    function renderDashboard() {
        $("totalClients").textContent = clients.length;
        $("totalPolicies").textContent = policies.length;

        const premiumTotal = premiums.reduce(
            (sum, p) => sum + Number(p.amount || 0), 0
        );

        const commissionTotal = commissions.reduce(
            (sum, c) => sum + Number(c.amount || 0), 0
        );

        $("totalPremium").textContent = money(premiumTotal);
        $("totalCommission").textContent = money(commissionTotal);

        $("recentClientsTable").innerHTML =
            clients.slice(-5).reverse().map(c => `
                <tr>
                    <td>${escapeHTML(c.name)}</td>
                    <td>${escapeHTML(c.phone)}</td>
                    <td>${escapeHTML(c.email)}</td>
                </tr>
            `).join("") ||
            '<tr><td colspan="3">No clients available</td></tr>';

        $("upcomingRenewals").innerHTML = renewals.length
            ? `<div class="table-wrapper"><table>
                <thead><tr><th>Policy</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead>
                <tbody>${renewals.slice(-5).map(r => `
                    <tr>
                        <td>${escapeHTML(r.policyNumber)}</td>
                        <td>${escapeHTML(r.date)}</td>
                        <td>${money(r.amount)}</td>
                        <td>${escapeHTML(r.status)}</td>
                    </tr>`).join("")}
                </tbody></table></div>`
            : "<p>No upcoming renewals.</p>";
    }

    // ---------- Reports ----------

    let policyChart = null;

    function renderReports() {
        $("reportClients").textContent = clients.length;
        $("reportPolicies").textContent = policies.length;

        const premiumTotal = premiums.reduce(
            (sum, p) => sum + Number(p.amount || 0), 0
        );

        const commissionTotal = commissions.reduce(
            (sum, c) => sum + Number(c.amount || 0), 0
        );

        $("reportPremium").textContent = money(premiumTotal);
        $("reportCommission").textContent = money(commissionTotal);

        $("reportPoliciesTable").innerHTML = policies.map(p => `
            <tr>
                <td>${escapeHTML(p.policyNumber || p.id)}</td>
                <td>${escapeHTML(p.type)}</td>
                <td>${money(p.premium)}</td>
                <td>${escapeHTML(p.status)}</td>
            </tr>
        `).join("") ||
        '<tr><td colspan="4">No report data available</td></tr>';

        drawChart();
    }

    function drawChart() {
        const canvas = $("policyChart");
        if (!canvas || typeof Chart === "undefined") return;

        const counts = {};

        policies.forEach(policy => {
            counts[policy.type] = (counts[policy.type] || 0) + 1;
        });

        if (policyChart) policyChart.destroy();

        policyChart = new Chart(canvas, {
            type: "doughnut",
            data: {
                labels: Object.keys(counts).length
                    ? Object.keys(counts)
                    : ["No policies yet"],
                datasets: [{
                    label: "Policies",
                    data: Object.keys(counts).length
                        ? Object.values(counts)
                        : [1]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }

    // ---------- CSV Export ----------

    $("exportCSVBtn").addEventListener("click", function () {
        const headings = [
            "Policy ID", "Client", "Policy Type",
            "Premium", "Term", "Sum Assured", "Status"
        ];

        const rows = policies.map(p => [
            p.policyNumber || p.id,
            clients.find(c => c.id === p.clientId)?.name || "",
            p.type,
            p.premium,
            p.term,
            p.sumAssured,
            p.status
        ]);

        const csv = [headings, ...rows].map(row =>
            row.map(cell =>
                '"' + String(cell ?? "").replace(/"/g, '""') + '"'
            ).join(",")
        ).join("\n");

        const blob = new Blob([csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "AgentPro-Report.csv";
        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);
    });

    $("printReportBtn").addEventListener("click", function () {
        window.print();
    });

    // ---------- Dark Mode ----------

    $("darkModeBtn").addEventListener("click", function () {
        document.body.classList.toggle("dark-mode");

        localStorage.setItem(
            "agentpro_darkMode",
            document.body.classList.contains("dark-mode") ? "true" : "false"
        );
    });

    if (localStorage.getItem("agentpro_darkMode") === "true") {
        document.body.classList.add("dark-mode");
    }

    // ---------- Notifications ----------

    $("notificationBtn").addEventListener("click", function () {
        const today = new Date();
        const upcoming = renewals.filter(r => {
            if (!r.date) return false;

            const dueDate = new Date(r.date + "T00:00:00");
            const difference = (dueDate - today) / 86400000;

            return difference >= 0 && difference <= 30;
        });

        $("notificationCount").textContent = upcoming.length;

        message(upcoming.length
            ? upcoming.length + " renewal(s) are due within 30 days."
            : "No renewals are due within the next 30 days."
        );
    });

    // ---------- Render everything ----------

    function renderAll() {
        renderClients();
        renderPolicies();
        renderPremiums();
        renderCommissions();
        renderRenewals();
        renderClaims();
        renderLeads();
        renderDashboard();
        renderReports();

        const today = new Date();

        const dueCount = renewals.filter(r => {
            if (!r.date) return false;
            const days = (new Date(r.date + "T00:00:00") - today) / 86400000;
            return days >= 0 && days <= 30;
        }).length;

        $("notificationCount").textContent = dueCount;
    }

    // ---------- Application startup ----------

    if (localStorage.getItem("agentpro_loggedIn") === "true") {
        openApplication();
    } else {
        $("loginScreen").hidden = false;
        $("appContainer").hidden = true;
    }

});
