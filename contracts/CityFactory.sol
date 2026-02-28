// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./Agent.sol";

contract CityFactory {
    struct AgentInfo {
        address agentAddress;
        string name;
        Agent.Role role;
        uint256 createdAt;
    }
    
    address public mayor;
    AgentInfo[] public agents;
    mapping(address => bool) public isAgent;
    
    uint256 public totalTransactions;
    uint256 public cityBudget;
    uint256 public taxRate; // basis points (100 = 1%)
    uint256 public energyPrice; // in wei
    uint256 public securityLevel; // 0-100
    
    event AgentCreated(address indexed agentAddress, string name, Agent.Role role, uint256 timestamp);
    event CityMetricsUpdated(uint256 taxRate, uint256 energyPrice, uint256 securityLevel, uint256 timestamp);
    event EmergencyDeclared(string reason, uint256 timestamp);
    event TaxCollected(address indexed from, uint256 amount, uint256 timestamp);
    
    modifier onlyMayor() {
        require(msg.sender == mayor, "Only mayor can call this");
        _;
    }
    
    constructor() {
        mayor = msg.sender;
        taxRate = 200; // 2%
        energyPrice = 0.0001 ether;
        securityLevel = 50;
    }
    
    receive() external payable {
        cityBudget += msg.value;
    }
    
    function createAgent(string memory _name, Agent.Role _role) external onlyMayor returns (address) {
        Agent agent = new Agent(_name, _role, mayor);
        
        AgentInfo memory info = AgentInfo({
            agentAddress: address(agent),
            name: _name,
            role: _role,
            createdAt: block.timestamp
        });
        
        agents.push(info);
        isAgent[address(agent)] = true;
        
        emit AgentCreated(address(agent), _name, _role, block.timestamp);
        return address(agent);
    }
    
    function updateCityMetrics(uint256 _taxRate, uint256 _energyPrice, uint256 _securityLevel) external onlyMayor {
        taxRate = _taxRate;
        energyPrice = _energyPrice;
        securityLevel = _securityLevel;
        
        emit CityMetricsUpdated(_taxRate, _energyPrice, _securityLevel, block.timestamp);
    }
    
    function declareEmergency(string memory _reason) external onlyMayor {
        securityLevel = 100;
        emit EmergencyDeclared(_reason, block.timestamp);
    }
    
    function collectTax() external payable {
        require(msg.value > 0, "Must send tax");
        cityBudget += msg.value;
        totalTransactions++;
        emit TaxCollected(msg.sender, msg.value, block.timestamp);
    }
    
    function distributeFunds(address payable _to, uint256 _amount) external onlyMayor {
        require(cityBudget >= _amount, "Insufficient budget");
        cityBudget -= _amount;
        _to.transfer(_amount);
    }
    
    function incrementTransactions() external {
        require(isAgent[msg.sender], "Only agents can increment");
        totalTransactions++;
    }
    
    function getAgentCount() external view returns (uint256) {
        return agents.length;
    }
    
    function getAllAgents() external view returns (AgentInfo[] memory) {
        return agents;
    }
    
    function getCityStatus() external view returns (
        uint256 _agents,
        uint256 _transactions,
        uint256 _budget,
        uint256 _taxRate,
        uint256 _energyPrice,
        uint256 _securityLevel
    ) {
        return (agents.length, totalTransactions, cityBudget, taxRate, energyPrice, securityLevel);
    }
}
