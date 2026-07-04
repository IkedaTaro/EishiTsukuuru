document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('mindmapNetwork');
    
    // Load from localStorage or use defaults
    let nodesData = JSON.parse(localStorage.getItem('eishi_mindmap_nodes')) || [
        { id: 1, label: 'Central Idea', shape: 'box', color: '#ffc107' }
    ];
    let edgesData = JSON.parse(localStorage.getItem('eishi_mindmap_edges')) || [];

    let nodes = new vis.DataSet(nodesData);
    let edges = new vis.DataSet(edgesData);

    let data = {
        nodes: nodes,
        edges: edges
    };
    
    let options = {
        manipulation: {
            enabled: true,
            addNode: function (data, callback) {
                // Not using the default add node UI, using our own input
                callback(data);
            },
            addEdge: function (data, callback) {
                if (data.from == data.to) {
                    var r = confirm("Do you want to connect the node to itself?");
                    if (r != true) {
                        callback(null);
                        return;
                    }
                }
                callback(data);
                saveMindmap();
            },
            editEdge: false,
            deleteNode: function (data, callback) {
                callback(data);
                saveMindmap();
            },
            deleteEdge: function (data, callback) {
                callback(data);
                saveMindmap();
            }
        },
        physics: {
            enabled: true,
            solver: 'forceAtlas2Based'
        }
    };

    let network = new vis.Network(container, data, options);

    // Save function
    function saveMindmap() {
        const currentNodes = nodes.get();
        const currentEdges = edges.get();
        localStorage.setItem('eishi_mindmap_nodes', JSON.stringify(currentNodes));
        localStorage.setItem('eishi_mindmap_edges', JSON.stringify(currentEdges));
    }

    // Update positions after drag
    network.on("dragEnd", function (params) {
        saveMindmap(); // Vis network automatically updates node dataset with x,y if they change? Actually might need more handling if layout isn't physical
    });
    
    // Add Node Button
    const addNodeBtn = document.getElementById('addNodeBtn');
    const newNodeLabel = document.getElementById('newNodeLabel');
    
    addNodeBtn.addEventListener('click', () => {
        const label = newNodeLabel.value.trim();
        if (label) {
            nodes.add({
                label: label,
                shape: 'box',
                color: '#97c2fc'
            });
            newNodeLabel.value = '';
            saveMindmap();
        }
    });

    // Clear All Button
    const clearBtn = document.getElementById('clearMindmapBtn');
    clearBtn.addEventListener('click', () => {
        if(confirm("Are you sure you want to clear the mindmap?")) {
            nodes.clear();
            edges.clear();
            nodes.add({ id: 1, label: 'Central Idea', shape: 'box', color: '#ffc107' });
            saveMindmap();
        }
    });
});
