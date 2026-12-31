---
layout: default
nav_key: places
permalink: /places/
title: "Places You've Been"
subtitle: "Beyond Coppervane's walls"
---

<a href="{{ '/coppervane/' | relative_url }}">Coppervane</a> has its own page. This is everywhere else the band has actually set foot, or at least gotten close enough to. Most of it is in the Firwood, the forest Coppervane backs onto: logging trails, old growth, and more than a few stretches that stop making sense if you wander too far off the marked paths.

{% assign beyond = site.data.places | where: "area", "beyond" %}
{% include entry-groups.html entries=beyond kind="places" %}

<p class="placeholder-note">More gets added here as the band actually travels.</p>
