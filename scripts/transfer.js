$(document).ready(function () {

  const token = getCookie("token");
  const userId = getCookie("user_id");
  const preselected = new URLSearchParams(location.search).get("from");
  let accounts = [];

  function showError(text) {
    $("#message").text(text).prop("hidden", false);
  }

  function label(a) {
    return `${typeName(a.account_type)} - ${a.bank_account_id}`;
  }

  function fillToList() {
    const fromId = $("#fromAccount").val();
    $("#toAccount").empty();
    accounts.filter(a => String(a.bank_account_id) !== fromId).forEach(a => {
      $("#toAccount").append(`<option value="${a.bank_account_id}">${label(a)}</option>`);
    });
  }

  function showFromBalance() {
    $("#fromBalance").text("Loading balance...");
    getAccountBalance($("#fromAccount").val(), function (balance) {
      $("#fromBalance").text("Available balance: " + money(balance));
    }, function () {
      $("#fromBalance").text("Could not load the balance.");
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
        accounts = profile.bank_accounts;
        $("#username").text(profile.username);

        accounts.forEach(a => {
          $("#fromAccount").append(`<option value="${a.bank_account_id}">${label(a)}</option>`);
        });

        if (accounts.some(a => String(a.bank_account_id) === preselected)) {
          $("#fromAccount").val(preselected);
        }

        fillToList();
        showFromBalance();
        $("#transferCard").prop("hidden", false);
      },
      error: function () {
        showError("Could not load your accounts.");
      }
    });
  }

  $("#fromAccount").on("change", function () {
    fillToList();
    showFromBalance();
  });

  $("#transferForm").on("submit", function (event) {
    event.preventDefault();
    $("#message").prop("hidden", true);

    const fromId = $("#fromAccount").val();
    const toId = $("#toAccount").val();
    const amount = parseFloat($("#amount").val());

    if (!toId) {
      showError("You need a second account to transfer to.");
    } else if (!(amount > 0)) {
      showError("Enter an amount greater than $0.00.");
    } else {
      getAccountBalance(fromId, function (balance) {
        if (amount > balance) {
          showError("Insufficient funds. The available balance is " + money(balance) + ".");
        } else {
          location.href = `transfer_confirmation.html?from=${fromId}&to=${toId}&amount=${amount.toFixed(2)}`;
        }
      }, function () {
        showError("Could not check your balance.");
      });
    }
  });

});
