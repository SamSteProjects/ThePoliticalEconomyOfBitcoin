import { mining, credit, fragility, security, rebound } from "./economics.mjs";

const descriptions = {
  mining: [mining, [
    ["price","BTC price (USD)",47362,1,250000,1],["electricity","Electricity cost (USD/kWh)",.045,.001,.5,.001],
    ["efficiency","ASIC efficiency (J/TH)",20,1,80,.1],["difficulty","Difficulty (trillions)",145,1,600,.1],
    ["subsidy","Subsidy (BTC/block)",3.125,0,6.25,.000001],["fee","Fees (BTC/block)",.0259,0,10,.0001],
    ["apr","Annual financing rate (fraction)",.09,0,.5,.005],["capacity","Installed capacity (EH/s)",1,.001,100,.001]
  ],{revenue:"Daily reward revenue (USD)",work:"Next-day active work (EH/s)",kwh:"Daily electricity (kWh)",financing:"Daily financing cost (USD)",operatingMargin:"Cash margin after assumed financing (USD)",plannedAddition:"Gross planned replacement/addition (EH/s)",retirements:"Physical retirement (EH/s)"}],
  credit: [credit, [
    ["base","Settlement reserve",100,0,1000,1],["deposit","Opening deposits",100,0,1000,1],["loan","Opening loans",35,0,1000,1],
    ["draw","New loan requested",100,0,1000,1],["repayment","Principal repayment",40,0,1000,1],["reserve","Deposit reserve rule (fraction)",0,0,1,.05]
  ],{base:"Settlement reserves",deposits:"Closing deposits",loans:"Closing loans",eligible:"Loan draw under reserve constraint",repayment:"Settled principal",delta:"Matched loan and deposit change"}],
  fragility: [fragility, [
    ["cash","Available cash (USD)",5000,0,50000,1],["btc","Pledged BTC",2,0,20,.1],["mark","BTC mark (USD)",45000,1,200000,1],
    ["depth","Executable depth (BTC)",1,0,20,.1],["impact","Price decline per BTC sold (USD)",5000,0,50000,1],
    ["due","Payment due (USD)",65000,0,200000,1],["haircut","Collateral haircut (fraction)",.45,0,1,.01],
    ["refinance","Refinancing cap (USD)",7500,0,100000,1],["lag","Settlement after deadline (0 or 1)",0,0,1,1]
  ],{borrowing:"Refinancing received (USD)",encumbered:"Collateral pledged to refinancing (BTC)",filled:"BTC sold and settled",proceeds:"Settled sale cash (USD)",averagePrice:"Average modeled sale price (USD/BTC)",lenderShortfall:"Unpaid amount at deadline (USD)",conditionalLenderLoss:"Conditional loss after remaining collateral recovery (USD)"}],
  security: [security, [
    ["work","Computational work (EH/s)",900,0,4000,1],["difficulty","Starting difficulty (trillions)",145,1,600,.1],
    ["progress","Blocks completed in epoch",1570,0,2015,1],["age","Elapsed epoch days",11.64,.01,30,.01],["days","Scenario days",14,.1,90,.1],
    ["price","BTC price (USD)",47362,1,250000,1],["subsidy","Subsidy (BTC/block)",3.125,0,6.25,.000001],["fee","Fees (BTC/block)",.0259,0,10,.0001]
  ],{work:"Assumed work (EH/s)",blocks:"Expected blocks",grossRevenue:"Scenario gross reward (USD)",difficulty:"Final difficulty (trillions)",retargets:"Reached retargets"}],
  rebound: [rebound, [
    ["work","Opening work (EH/s)",1,.001,2000,.001],["efficiency","Opening ASIC efficiency (J/TH)",20,1,80,.1],
    ["improvement","Efficiency gain (fraction)",.2,0,.95,.01],["response","Work growth (fraction)",.25,-1,3,.01],
    ["overhead","Facility PUE",1.1,1,2,.01]
  ],{original:"Opening electricity (kWh/day)",fixed:"Electricity at fixed work (kWh/day)",actual:"Electricity with work response (kWh/day)",change:"Change from opening (kWh/day)",rebound:"Share of engineering savings offset (fraction)"}]
};

const format = new Intl.NumberFormat("en-US", {maximumFractionDigits: 4});
for (const section of document.querySelectorAll("[data-econ-lab]")) {
  const [compute, columns, labels] = descriptions[section.dataset.econLab];
  const form = document.createElement("form");
  const fields = document.createElement("fieldset");
  const legend = document.createElement("legend");
  legend.textContent = "Scenario inputs";
  fields.append(legend);
  const inputs = columns.map(([key, text, value, min, max, step]) => {
    const label = document.createElement("label");
    label.append(text);
    const input = Object.assign(document.createElement("input"), {name:key, type:"number",value,min,max,step,required:true});
    label.append(input);
    fields.append(label);
    return input;
  });
  const output = document.createElement("output");
  output.setAttribute("role", "status");
  const update = () => {
    if (!form.checkValidity()) {
      output.textContent = "Enter valid values within the field limits.";
      return;
    }
    const values = Object.fromEntries(inputs.map(input => [input.name,input.valueAsNumber]));
    output.textContent = Object.entries(compute(values)).map(([key,value]) => `${labels[key]}  ${format.format(value)}`).join("\n");
  };
  form.addEventListener("input", update);
  form.addEventListener("submit", event => event.preventDefault());
  form.append(fields, output);
  section.replaceChildren(form);
  update();
}
