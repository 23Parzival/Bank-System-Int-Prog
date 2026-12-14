function getCookie(name) {
  const match = document.cookie.match(new RegExp("(^| )" + name + "=([^;]+)"));
  return match ? match[2] : null;
}

function money(n) {
  return n.toLocaleString("en-CA", { style: "currency", currency: "CAD" });
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function typeName(type) {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

function getAccountBalance(accountId, callback, onError) {
  $.ajax({
    url: `data/transactions_${accountId}.json`,
    method: "GET",
    dataType: "json",
    success: function (data) {
      let balance = data.opening_balance;
      data.transactions.forEach(t => {
        balance += t.transaction_type === "deposit" ? t.amount : -t.amount;
      });
      callback(round2(balance));
    },
    error: onError
  });
}
