/**
 * The small page the locator practice runs against. Every locator is evaluated against a copy of
 * this HTML, never against the rest of the site.
 */
export const sandboxHtml = `<section class="panel">
<h2>Orders</h2>
<table data-testid="orders">
<thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Action</th></tr></thead>
<tbody>
<tr data-testid="order-row"><td>A-1001</td><td>Ana</td><td>$40</td><td><button class="btn btn-danger">Cancel</button></td></tr>
<tr data-testid="order-row"><td>A-1002</td><td>Luis</td><td>$75</td><td><button class="btn btn-danger">Cancel</button></td></tr>
<tr data-testid="order-row"><td>A-1003</td><td>Sofia</td><td>$12</td><td><button class="btn btn-danger">Cancel</button></td></tr>
</tbody>
</table>
<form class="account">
<h2>Account</h2>
<label for="pg-email">Email</label>
<input id="pg-email" class="form-control input-lg" type="email" placeholder="you@example.com">
<label for="pg-password">Password</label>
<input id="pg-password" class="form-control" type="password">
<label><input type="checkbox" class="remember"> Remember me</label>
<button type="submit" class="btn btn-primary" data-testid="save">Save changes</button>
</form>
<nav class="menu">
<a class="item" href="#home">Home</a>
<div class="group"><a class="item" href="#settings">Settings</a></div>
</nav>
<div class="cards">
<div class="card active"><p>Standard</p><button class="btn">Send</button></div>
<div class="card inactive"><span>Express</span><button class="btn secondary">Send and exit</button></div>
<div class="card"><p>Pickup</p><button class="btn" disabled>Send later</button></div>
</div>
<div class="steps">
<h3>Checkout steps</h3>
<p>Pick a plan</p>
<p>Pay</p>
</div>
</section>`;
