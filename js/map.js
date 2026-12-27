let worldGeoCache = null;

async function loadWorldGeo() {
    if (worldGeoCache) return worldGeoCache;
    const res = await fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json');
    const topo = await res.json();
    worldGeoCache = topojson.feature(topo, topo.objects.countries);
    return worldGeoCache;
}

/**
 * Renders a vector world map and smoothly zooms into the target country.
 * Falls back to coordinate zoom + pulsing pin for tiny island nations (e.g., Oceania).
 */
export async function renderCountryMap(container, country = null) {
    if (!container || typeof d3 === 'undefined') return;

    const world = await loadWorldGeo();
    const width = container.clientWidth || 360;
    const height = container.clientHeight || 180;

    container.innerHTML = '';
    const svg = d3.select(container)
        .append('svg')
        .attr('viewBox', `0 0 ${width} ${height}`)
        .attr('width', '100%')
        .attr('height', '100%');

    const projection = d3.geoNaturalEarth1().fitExtent(
        [[8, 8], [width - 8, height - 8]],
        world
    );
    const path = d3.geoPath(projection);
    const g = svg.append('g');

    // Draw base countries
    const paths = g.selectAll('path')
        .data(world.features)
        .join('path')
        .attr('d', path)
        .attr('fill', d => (country && String(d.id) === String(country.isoNumeric)) ? '#1a73e8' : '#b7d7f7')
        .attr('stroke', '#ffffff')
        .attr('stroke-width', 0.5);

    if (!country) return;

    // Draw pulsing pin at country coordinates
    const coords = projection([country.lng, country.lat]);
    if (coords) {
        const [px, py] = coords;
        const pinGroup = g.append('g').attr('transform', `translate(${px}, ${py})`);

        pinGroup.append('circle')
            .attr('r', 5)
            .attr('fill', '#f97316')
            .attr('class', 'map-pin-pulse');

        pinGroup.append('circle')
            .attr('r', 3.5)
            .attr('fill', '#f97316')
            .attr('stroke', '#ffffff')
            .attr('stroke-width', 1.2);
    }

    // Calculate smart auto-zoom transform
    const targetFeature = world.features.find(f => String(f.id) === String(country.isoNumeric));
    let tx = 0, ty = 0, scale = 1;

    if (targetFeature) {
        const [[x0, y0], [x1, y1]] = path.bounds(targetFeature);
        const dx = Math.max(x1 - x0, 12);
        const dy = Math.max(y1 - y0, 12);
        const cx = (x0 + x1) / 2;
        const cy = (y0 + y1) / 2;
        scale = Math.max(2, Math.min(6, 0.55 / Math.max(dx / width, dy / height)));
        tx = width / 2 - scale * cx;
        ty = height / 2 - scale * cy;
    } else if (coords) {
        // Small island nations not in 110m polygons
        scale = 5;
        tx = width / 2 - scale * coords[0];
        ty = height / 2 - scale * coords[1];
    }

    // Keep strokes crisp when zoomed
    paths.attr('stroke-width', 0.6 / Math.sqrt(scale));

    g.transition()
        .duration(650)
        .ease(d3.easeCubicOut)
        .attr('transform', `translate(${tx}, ${ty}) scale(${scale})`);
}