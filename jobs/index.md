---
layout: default
nav_key: jobs
permalink: /jobs/
title: "Jobs and Debts"
subtitle: "What's on your plate, and who's waiting"
---

Work you've been offered, things you owe, and things you said you'd get to. Nothing here has to be done, or done in this order.

{% assign open = site.data.jobs | where: "state", "open" %}{% assign done = site.data.jobs | where: "state", "done" %}
<h2 id="open-jobs">Open</h2>
{% include entries.html entries=open kind="jobs" %}

<h2 id="done-jobs">Done</h2>
{% include entries.html entries=done kind="jobs" %}
