
document.getElementById('generate-btn').addEventListener('click', function () {
    const numTimetables = parseInt(document.getElementById('num-timetables').value, 10);
    const classNamesInput = document.getElementById('class-names').value.trim();
    const numClasses = parseInt(document.getElementById('num-classes').value, 10);
    const numDays = parseInt(document.getElementById('num-days').value, 10);
    const subjectsInput = document.getElementById('subjects').value;

    // Basic validation
    if (
        isNaN(numTimetables) || numTimetables <= 0 ||
        !classNamesInput ||
        numClasses <= 0 || numDays <= 0 || subjectsInput.trim() === ''
    ) {
        alert('Please fill in all fields correctly.');
        return;
    }

    const classNames = classNamesInput.split(',').map(s => s.trim()).filter(s => s);
    if (classNames.length !== numTimetables) {
        alert('Number of class names must match the number of timetables.');
        return;
    }

    const subjects = subjectsInput.split(',').map(s => s.trim()).filter(s => s);
    if (subjects.length === 0) {
        alert('Please enter at least one subject for generating timetable.');
        return;
    }
    if (numClasses > subjects.length) {
        alert('Number of classes per day cannot exceed number of subjects.');
        return;
    }

    // Generate all timetables in a new window
    const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    let allTablesHTML = `
        <html>
        <head>
            <title>Generated Timetables</title>
            <style>
                body { font-family: Arial, sans-serif; margin: 40px; }
                table { border-collapse: collapse; width: 100%; margin-bottom: 40px; }
                th, td { border: 3px solid #000; padding: 15px; text-align: center; }
                th { background: #ffea00ff; }
                .download-btn { margin: 20px 10px 20px 0; padding: 10px 20px; font-size: 16px; background: #f0e90bff; color: #000000ff; border: none; cursor: pointer; border-radius: 10px; }
                .class-title { color: #000 !important; font-weight: bold; font-size: 1.5em; }
                .timetable-block { margin-bottom: 60px; }
            </style>
            <script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"></script>
            <script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>
        </head>
        <body>
            <h2 style="text-align:center;">All Generated Timetables</h2>
            <button class="download-btn" onclick="downloadAllPDF()">Download ALL as PDF</button>
            <button class="download-btn" onclick="downloadAllJPG()">Download ALL as JPG</button>
    `;

    for (let t = 0; t < numTimetables; t++) {
        const className = escapeHtml(classNames[t]);
        allTablesHTML += `
            <div class="timetable-block" id="timetable-container-${t}">
                <h2 class="class-title">Timetable for Class: ${className}</h2>
                <table>
                    <tr>
                        <th>Day \\ Class</th>
        `;
        for (let i = 1; i <= numClasses; i++) {
            allTablesHTML += `<th>Class ${i}</th>`;
        }
        allTablesHTML += '</tr>';

        for (let i = 0; i < numDays; i++) {
            allTablesHTML += `<tr><td>${daysOfWeek[i] || `Day ${i + 1}`}</td>`;
            const shuffledSubjects = shuffleArray(subjects).slice(0, numClasses);
            for (let j = 0; j < numClasses; j++) {
                allTablesHTML += `<td>${escapeHtml(shuffledSubjects[j])}</td>`;
            }
            allTablesHTML += '</tr>';
        }

        allTablesHTML += `
                </table>
                <button class="download-btn" onclick="downloadPDF(${t})">Download as PDF</button>
                <button class="download-btn" onclick="downloadJPG(${t})">Download as JPG</button>
            </div>
        `;
    }

    allTablesHTML += `
        <script>
            function hideButtons(idx) {
                if (typeof idx === "number") {
                    document.querySelector('#timetable-container-' + idx + ' .download-btn').style.display = 'none';
                    var btns = document.querySelectorAll('#timetable-container-' + idx + ' .download-btn');
                    btns.forEach(btn => btn.style.display = 'none');
                } else {
                    var btns = document.querySelectorAll('.download-btn');
                    btns.forEach(btn => btn.style.display = 'none');
                }
            }
            function showButtons(idx) {
                if (typeof idx === "number") {
                    var btns = document.querySelectorAll('#timetable-container-' + idx + ' .download-btn');
                    btns.forEach(btn => btn.style.display = '');
                } else {
                    var btns = document.querySelectorAll('.download-btn');
                    btns.forEach(btn => btn.style.display = '');
                }
            }
            function downloadPDF(idx) {
                hideButtons(idx);
                setTimeout(function() {
                    html2canvas(document.getElementById('timetable-container-' + idx)).then(function(canvas) {
                        showButtons(idx);
                        const imgData = canvas.toDataURL('image/png');
                        const pdf = new window.jspdf.jsPDF();
                        const imgProps = pdf.getImageProperties(imgData);
                        const pdfWidth = pdf.internal.pageSize.getWidth();
                        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
                        // Add class name in black above the image
                        const className = document.querySelector('#timetable-container-' + idx + ' .class-title').textContent;
                        pdf.setFont('helvetica', 'bold');
                        pdf.setFontSize(18);
                        pdf.setTextColor(0,0,0);
                        pdf.text(className, 10, 15);
                        pdf.addImage(imgData, 'PNG', 0, 20, pdfWidth, pdfHeight);
                        pdf.save(className.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '.pdf');
                    });
                }, 100);
            }
            function downloadJPG(idx) {
                hideButtons(idx);
                setTimeout(function() {
                    html2canvas(document.getElementById('timetable-container-' + idx)).then(function(canvas) {
                        showButtons(idx);
                        // Create a new canvas to add class name in black on top
                        const newCanvas = document.createElement('canvas');
                        const ctx = newCanvas.getContext('2d');
                        newCanvas.width = canvas.width;
                        newCanvas.height = canvas.height + 60;
                        ctx.fillStyle = "#fff";
                        ctx.fillRect(0, 0, newCanvas.width, newCanvas.height);
                        ctx.fillStyle = "#000";
                        ctx.font = "bold 32px Arial";
                        const className = document.querySelector('#timetable-container-' + idx + ' .class-title').textContent;
                        ctx.fillText(className, 20, 40);
                        ctx.drawImage(canvas, 0, 60);
                        const link = document.createElement('a');
                        link.href = newCanvas.toDataURL('image/jpeg');
                        link.download = className.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '.jpg';
                        link.click();
                    });
                }, 100);
            }
            function downloadAllPDF() {
                hideButtons();
                setTimeout(function() {
                    const blocks = document.querySelectorAll('.timetable-block');
                    const pdf = new window.jspdf.jsPDF();
                    let first = true;
                    function addBlockToPDF(i) {
                        if (i >= blocks.length) {
                            showButtons();
                            pdf.save('all_timetables.pdf');
                            return;
                        }
                        html2canvas(blocks[i]).then(function(canvas) {
                            const imgData = canvas.toDataURL('image/png');
                            const imgProps = pdf.getImageProperties(imgData);
                            const pdfWidth = pdf.internal.pageSize.getWidth();
                            const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
                            if (!first) pdf.addPage();
                            first = false;
                            const className = blocks[i].querySelector('.class-title').textContent;
                            pdf.setFont('helvetica', 'bold');
                            pdf.setFontSize(18);
                            pdf.setTextColor(0,0,0);
                            pdf.text(className, 10, 15);
                            pdf.addImage(imgData, 'PNG', 0, 20, pdfWidth, pdfHeight);
                            addBlockToPDF(i+1);
                        });
                    }
                    addBlockToPDF(0);
                }, 100);
            }
            function downloadAllJPG() {
                hideButtons();
                setTimeout(function() {
                    const blocks = document.querySelectorAll('.timetable-block');
                    blocks.forEach((block, idx) => {
                        html2canvas(block).then(function(canvas) {
                            // Create a new canvas to add class name in black on top
                            const newCanvas = document.createElement('canvas');
                            const ctx = newCanvas.getContext('2d');
                            newCanvas.width = canvas.width;
                            newCanvas.height = canvas.height + 60;
                            ctx.fillStyle = "#fff";
                            ctx.fillRect(0, 0, newCanvas.width, newCanvas.height);
                            ctx.fillStyle = "#000";
                            ctx.font = "bold 32px Arial";
                            const className = block.querySelector('.class-title').textContent;
                            ctx.fillText(className, 20, 40);
                            ctx.drawImage(canvas, 0, 60);
                            const link = document.createElement('a');
                            link.href = newCanvas.toDataURL('image/jpeg');
                            link.download = className.replace(/[^a-z0-9]/gi, '_').toLowerCase() + '.jpg';
                            link.click();
                        });
                    });
                    setTimeout(showButtons, 1000);
                }, 100);
            }
        </script>
        </body>
        </html>
    `;

    const win = window.open('', '_blank');
    win.document.open();
    win.document.write(allTablesHTML);
    win.document.close();
});

// Fisher-Yates shuffle
function shuffleArray(array) {
    const arr = array.slice();
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

// Escape HTML to prevent XSS in output
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;',
    };
    return text.replace(/[&<>"']/g, function(m) { return map[m]; });
}