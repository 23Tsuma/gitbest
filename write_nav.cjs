const fs = require('fs');
const path = 'c:/Users/User/Downloads/kalisana-main/kalisana-main/src/app/components/Navbar.tsx';

// Read the original file (which has the holiday home routes and proper structure already)
// Just fix the missing closing divs
let c = fs.readFileSync(path, 'utf8');

// Fix the stayMenuOpen dropdown - it's missing closing div </div>
// Find the pattern: after the map close, there's no closing div for the rounded-xl border div
// The issue is: after the map, we need to close the div with className="flex flex-col py-0.5"
// then close the div with className="rounded-xl border..."
// then close the div with className="absolute left-0..."
// then close the div that's the stayMenuOpen condition

// Fix 1: Add missing closing div for holiday homes dropdown panel
// The dropdown div for stay menu is missing </div> before </div>)}
// Find the pattern: ...</button>))}  </div>  </div>  )}
// Currently it's: ...</button>))}  </div>  )}

// Let me count the divs in the stayMenuOpen section
// The pattern should be:
// <div className="absolute left-0...">   <-- opens
//   <div className="rounded-xl border...">   <-- opens
//     <div className="flex flex-col...">   <-- opens
//       {[].map(...)}   <-- items
//     </div>   <-- close flex flex-col
//   </div>   <-- close rounded-xl border
// </div>   <-- close absolute

// Check if we have the right number of closing divs
// Let's just find the pattern and fix it

// Find the section around the stayMenuOpen dropdown
const stayDropdownStart = c.indexOf('{stayMenuOpen && (');
if (stayDropdownStart !== -1) {
  // Find the content from stayDropdownStart to the next </div>)}
  const section = c.substring(stayDropdownStart, stayDropdownStart + 800);
  
  // Count opening divs vs closing divs in this section
  const openDivs = (section.match(/<div/g) || []).length;
  const closeDivs = (section.match(/<\/div>/g) || []).length;
  
  console.log(`Stay menu section: ${openDivs} opening divs, ${closeDivs} closing divs`);
  console.log(`Need ${openDivs - closeDivs} more closing divs`);
  
  // The section should have 3 div openings and 3 closings
  // If closeDivs < openDivs, we need to add more
  const missing = openDivs - closeDivs;
  if (missing > 0) {
    // Find the last </div> in the section and add missing closings after
    const lastCloseIdx = section.lastIndexOf('</div>');
    if (lastCloseIdx !== -1) {
      const afterLastClose = section.substring(lastCloseIdx + 6);
      // Check if the next thing is the closing ))}
      const insertPos = stayDropdownStart + lastCloseIdx + 6;
      const additionalClosings = '\n'.repeat(missing) + Array(missing).fill('</div>').join('\n') + '\n';
      c = c.substring(0, insertPos) + additionalClosings + c.substring(insertPos);
      console.log(`Added ${missing} closing divs`);
    }
  }
}

// Fix vehicles dropdown
const vehiclesDropdownStart = c.indexOf('{vehiclesMenuOpen && (');
if (vehiclesDropdownStart !== -1) {
  // Find the section from vehiclesDropdownStart to the next )}
  const section = c.substring(vehiclesDropdownStart, vehiclesDropdownStart + 700);
  const openDivs = (section.match(/<div/g) || []).length;
  const closeDivs = (section.match(/<\/div>/g) || []).length;
  console.log(`Vehicles menu section: ${openDivs} opening divs, ${closeDivs} closing divs`);
  
  const missing = openDivs - closeDivs;
  if (missing > 0) {
    const lastCloseIdx = section.lastIndexOf('</div>');
    if (lastCloseIdx !== -1) {
      const insertPos = vehiclesDropdownStart + lastCloseIdx + 6;
      const additionalClosings = '\n' + Array(missing).fill('</div>').join('\n') + '\n';
      c = c.substring(0, insertPos) + additionalClosings + c.substring(insertPos);
      console.log(`Added ${missing} closing divs for vehicles`);
    }
  }
}

// Fix services dropdown
const servicesDropdownStart = c.indexOf('{servicesMenuOpen && (');
if (servicesDropdownStart !== -1) {
  const section = c.substring(servicesDropdownStart, servicesDropdownStart + 700);
  const openDivs = (section.match(/<div/g) || []).length;
  const closeDivs = (section.match(/<\/div>/g) || []).length;
  console.log(`Services menu section: ${openDivs} opening divs, ${closeDivs} closing divs`);
  
  const missing = openDivs - closeDivs;
  if (missing > 0) {
    const lastCloseIdx = section.lastIndexOf('</div>');
    if (lastCloseIdx !== -1) {
      const insertPos = servicesDropdownStart + lastCloseIdx + 6;
      const additionalClosings = '\n' + Array(missing).fill('</div>').join('\n') + '\n';
      c = c.substring(0, insertPos) + additionalClosings + c.substring(insertPos);
      console.log(`Added ${missing} closing divs for services`);
    }
  }
}

fs.writeFileSync(path, c, 'utf8');
console.log('Navbar fixed successfully');
