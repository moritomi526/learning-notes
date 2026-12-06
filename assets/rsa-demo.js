(function () {
  function modPow(base, exp, mod) {
    var result = 1n;
    var b = ((base % mod) + mod) % mod;
    var e = exp;
    while (e > 0n) {
      if (e & 1n) result = (result * b) % mod;
      e >>= 1n;
      b = (b * b) % mod;
    }
    return result;
  }

  function egcd(a, b) {
    var oldR = a;
    var r = b;
    var oldS = 1n;
    var s = 0n;
    while (r !== 0n) {
      var q = oldR / r;
      var nextR = oldR - q * r;
      oldR = r;
      r = nextR;
      var nextS = oldS - q * s;
      oldS = s;
      s = nextS;
    }
    return { gcd: oldR, s: oldS };
  }

  function isPrime(n) {
    if (n < 2n) return false;
    if (n === 2n || n === 3n) return true;
    if (n % 2n === 0n || n % 3n === 0n) return false;
    var i = 5n;
    while (i * i <= n) {
      if (n % i === 0n || n % (i + 2n) === 0n) return false;
      i += 6n;
    }
    return true;
  }

  function parseDigits(value) {
    var text = String(value == null ? "" : value).trim();
    if (!/^[0-9]+$/.test(text) || text.length > 12) return null;
    return BigInt(text);
  }

  function row(label, value) {
    var dt = document.createElement("dt");
    dt.textContent = label;
    var dd = document.createElement("dd");
    dd.textContent = value;
    return [dt, dd];
  }

  function showMessage(out, kind, text) {
    var p = document.createElement("p");
    p.className = "calc-message " + kind;
    p.textContent = text;
    out.appendChild(p);
  }

  function calculate(form, out) {
    out.textContent = "";
    var p = parseDigits(form.p.value);
    var q = parseDigits(form.q.value);
    var e = parseDigits(form.e.value);
    var m = parseDigits(form.m.value);

    if (p === null || q === null || e === null || m === null) {
      showMessage(out, "warn", "計算できません。p、q、e、m には、12桁までの0以上の整数を入れてください。");
      return;
    }
    if (!isPrime(p) || !isPrime(q)) {
      showMessage(out, "warn", "計算できません。p と q は素数にしてください。");
      return;
    }
    if (p === q) {
      showMessage(out, "warn", "計算できません。p と q は、異なる素数にしてください。");
      return;
    }
    if (e < 1n) {
      showMessage(out, "warn", "計算できません。e は 1 以上にしてください。");
      return;
    }

    var n = p * q;
    var phi = (p - 1n) * (q - 1n);
    if (m >= n) {
      showMessage(out, "warn", "計算できません。メッセージ m は 0 以上、n = " + n.toString() + " 未満にしてください。");
      return;
    }

    var inverse = egcd(e, phi);
    if (inverse.gcd !== 1n) {
      showMessage(out, "warn", "計算できません。e は (p−1)(q−1) と互いに素である必要があります。");
      return;
    }

    var d = ((inverse.s % phi) + phi) % phi;
    var cipher = modPow(m, e, n);
    var plain = modPow(cipher, d, n);
    var product = e * d;
    var k = (product - 1n) / phi;

    var dl = document.createElement("dl");
    [
      row("n = p×q", n.toString()),
      row("(p−1)(q−1)", phi.toString()),
      row("秘密鍵 d", d.toString()),
      row("検算", e.toString() + " × " + d.toString() + " = " + product.toString() + " = " + phi.toString() + " × " + k.toString() + " + 1"),
      row("公開鍵", "(" + n.toString() + ", " + e.toString() + ")"),
      row("暗号文", cipher.toString()),
      row("復号", plain.toString())
    ].forEach(function (pair) {
      dl.appendChild(pair[0]);
      dl.appendChild(pair[1]);
    });
    out.appendChild(dl);

    if (plain === m) {
      showMessage(out, "ok", "復号結果はメッセージ " + m.toString() + " と一致しました。");
    } else {
      showMessage(out, "warn", "復号結果がメッセージと一致しません。");
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("rsa-form");
    var out = document.getElementById("rsa-out");
    if (!form || !out) return;
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      calculate(form, out);
    });
    calculate(form, out);
  });
})();
