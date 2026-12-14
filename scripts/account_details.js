$(document).ready(function () {

  const PAGE_SIZE = 20;
  let transactions = [];
  let currentList = [];

  function showPage(page) {
    const total = currentList.length;
    const pages = Math.ceil(total / PAGE_SIZE);
    const startIndex = (page - 1) * PAGE_SIZE;
    const items = currentList.slice(startIndex, startIndex + PAGE_SIZE);

    $("#transactionBody").empty();
    if (total === 0) {
      $("#transactionBody").append(`<tr><td colspan="5">No transactions found.</td></tr>`);
    }
    items.forEach(t => {
      const dep = t.transaction_type === "deposit";
      $("#transactionBody").append(`
        <tr>
          <td>${t.transaction_date}</td>
          <td>${t.description}</td>
          <td><span class="badge ${t.transaction_type}">${dep ? "Deposit" : "Withdrawal"}</span></td>
          <td class="num ${dep ? "amount-deposit" : "amount-withdrawal"}">${dep ? "+" : "-"}${money(t.amount)}</td>
          <td class="num">${money(t.balance)}</td>
        </tr>`);
    });

    $("#count").text(total === 0 ? "" : `Showing ${startIndex + 1}–${startIndex + items.length} of ${total} transactions`);

    $("#pagination").empty();
    if (pages > 1) {
      $("#pagination").append(`<button class="page-btn" data-page="${page - 1}" ${page === 1 ? "disabled" : ""}>&lt;</button>`);
      for (let p = 1; p <= pages; p++) {
        $("#pagination").append(`<button class="page-btn ${p === page ? "active" : ""}" data-page="${p}">${p}</button>`);
      }
      $("#pagination").append(`<button class="page-btn" data-page="${page + 1}" ${page === pages ? "disabled" : ""}>&gt;</button>`);
    }
  }

  function show(list) {
    currentList = list;
    showPage(1);
  }

  const token = getCookie("token");
  const userId = getCookie("user_id");
  const accountId = new URLSearchParams(location.search).get("account");

  function showError(message) {
    $("#message").text(message).prop("hidden", false);
  }

  function loadTransactions() {
    $.ajax({
      url: `data/transactions_${accountId}.json`,
      method: "GET",
      dataType: "json",
      success: function (data) {
        let balance = data.opening_balance;
        transactions = data.transactions
          .map((t, i) => ({ ...t, i }))
          .sort((a, b) => a.transaction_date.localeCompare(b.transaction_date) || a.i - b.i)
          .map(t => {
            balance += t.transaction_type === "deposit" ? t.amount : -t.amount;
            t.balance = round2(balance);
            return t;
          })
          .reverse();

        $("#accountBalance").text(money(transactions[0].balance));
        $("#accountInfo, #transactionSection").prop("hidden", false);
        show(transactions);
      },
      error: function () {
        showError("Could not load transactions.");
      }
    });
  }

  if (!token || !userId) {
    location.href = "login.html";
  } else {
    $.ajax({
      url: `data/profile_${userId}.json`,
      method: "GET",
      dataType: "json",
      success: function (profile) {
        const account = profile.bank_accounts.find(a => String(a.bank_account_id) === accountId);
        if (!account) {
          location.href = "profile.html";
          return;
        }

        $("#username").text(profile.username);
        $("#accountType").text(typeName(account.account_type) + " Account");
        $("#accountId").text(account.bank_account_id);
        $("#transferLink").attr("href", "transfer.html?from=" + accountId);

        loadTransactions();
      },
      error: function () {
        showError("Could not load profile.");
      }
    });
  }

  $("#pagination").on("click", ".page-btn", function () {
    showPage(Number($(this).data("page")));
  });

  $("#filterBtn").click(() => {
    const start = $("#startDate").val();
    const end = $("#endDate").val();
    if (start && end && start > end) {
      alert("The start date must be before the end date.");
      return;
    }
    show(transactions.filter(t => (!start || t.transaction_date >= start) && (!end || t.transaction_date <= end)));
  });

  $("#resetBtn").click(() => {
    $("#startDate, #endDate").val("");
    show(transactions);
  });

});
