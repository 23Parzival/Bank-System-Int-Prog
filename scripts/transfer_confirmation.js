$(document).ready(function () {

  const token = getCookie("token");
  const userId = getCookie("user_id");

  const params = new URLSearchParams(location.search);
  const fromId = params.get("from");
  const toId = params.get("to");
  const amount = parseFloat(params.get("amount"));

  function showLoadError() {
    $("#message").text("Could not load your account data.").prop("hidden", false);
  }

  if (!token || !userId) {
    location.href = "login.html";
  } else {
    $.ajax({
      url: `data/profile_${userId}.json`,
      method: "GET",
      dataType: "json",
      success: function (profile) {
        const from = profile.bank_accounts.find(a => String(a.bank_account_id) === fromId);
        const to = profile.bank_accounts.find(a => String(a.bank_account_id) === toId);

        if (!from || !to || fromId === toId || !(amount > 0)) {
          location.href = "transfer.html";
          return;
        }

        $("#username").text(profile.username);

        getAccountBalance(fromId, function (fromBalance) {
          if (amount > fromBalance) {
            location.href = "transfer.html";
            return;
          }

          getAccountBalance(toId, function (toBalance) {
            const now = new Date();
            const code = Math.floor(100000 + Math.random() * 900000);

            $("#transferAmount").text(money(amount));
            $("#transferDate").text(now.toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" }));
            $("#confirmationCode").text(code);

            $("#fromNumber").text(from.bank_account_id);
            $("#fromType").text(typeName(from.account_type));
            $("#fromBalance").text(money(round2(fromBalance - amount)));

            $("#toNumber").text(to.bank_account_id);
            $("#toType").text(typeName(to.account_type));
            $("#toBalance").text(money(round2(toBalance + amount)));

            $("#confirmation").prop("hidden", false);
          }, showLoadError);
        }, showLoadError);
      },
      error: showLoadError
    });
  }

});
